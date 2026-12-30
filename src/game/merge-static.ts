import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/** Imported models clone a material per part, so compare how they look, not which object they are. */
function lookKey(material: THREE.Material) {
  const m = material as THREE.MeshStandardMaterial;
  return [
    m.type,
    m.color?.getHex(),
    m.emissive?.getHex(),
    m.emissiveIntensity,
    m.roughness,
    m.metalness,
    m.map?.uuid,
    m.normalMap?.uuid,
    m.vertexColors,
    m.transparent,
    m.opacity,
    m.side,
    m.depthWrite,
  ].join("|");
}

/**
 * Bakes every still mesh under `root` into one mesh per look.
 * Sprites, instanced meshes and everything under `moving` stay as they are.
 */
export function mergeStatic(root: THREE.Object3D, moving: Iterable<THREE.Object3D> = [], byLook = false) {
  const skip = new Set(moving);
  root.updateMatrixWorld(true);
  const toRoot = root.matrixWorld.clone().invert();
  const groups = new Map<string, THREE.Mesh[]>();
  const visit = (obj: THREE.Object3D) => {
    if (skip.has(obj)) return;
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh && !(mesh as THREE.InstancedMesh).isInstancedMesh && !Array.isArray(mesh.material) && mesh.visible) {
      const geometry = mesh.geometry;
      const layout = `${Object.keys(geometry.attributes).sort().join(",")}/${geometry.index ? "i" : "n"}`;
      const key = `${byLook ? lookKey(mesh.material) : mesh.material.uuid}/${layout}`;
      const list = groups.get(key) ?? [];
      list.push(mesh);
      groups.set(key, list);
    }
    for (const child of obj.children) visit(child);
  };
  visit(root);

  for (const meshes of groups.values()) {
    // A mesh with children would take them along when it is removed.
    const flat = meshes.filter((mesh) => mesh.children.length === 0);
    if (flat.length < 2) continue;
    const parts = flat.map((mesh) => mesh.geometry.clone().applyMatrix4(toRoot.clone().multiply(mesh.matrixWorld)));
    const geometry = mergeGeometries(parts, false);
    for (const part of parts) part.dispose();
    if (!geometry) continue;
    const merged = new THREE.Mesh(geometry, flat[0]!.material);
    merged.receiveShadow = flat.some((mesh) => mesh.receiveShadow);
    merged.castShadow = flat.some((mesh) => mesh.castShadow);
    for (const mesh of flat) {
      if (!mesh.userData.keepGeometry) mesh.geometry.dispose();
      mesh.removeFromParent();
    }
    root.add(merged);
  }
}

/**
 * Bakes every plain colored mesh under `root` into one mesh that keeps the colors on its vertices.
 * Textured, glowing, see-through and physical-paint parts stay as they are, and so does anything under `moving`.
 */
export function bakeColors(root: THREE.Object3D, material: THREE.Material, moving: Iterable<THREE.Object3D> = []) {
  const skip = new Set(moving);
  root.updateMatrixWorld(true);
  const toRoot = root.matrixWorld.clone().invert();
  const found: THREE.Mesh[] = [];
  const visit = (obj: THREE.Object3D) => {
    if (skip.has(obj) || !obj.visible) return;
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh && !(mesh as THREE.InstancedMesh).isInstancedMesh && !Array.isArray(mesh.material) && mesh.children.length === 0) {
      const look = mesh.material as THREE.MeshStandardMaterial;
      const glows = look.emissive && look.emissive.getHex() !== 0 && look.emissiveIntensity > 0;
      if (look.type === "MeshStandardMaterial" && !look.map && !look.transparent && !look.vertexColors && !glows && mesh.geometry.attributes.normal) found.push(mesh);
    }
    for (const child of obj.children) visit(child);
  };
  visit(root);
  if (found.length < 2) return;
  const parts = found.map((mesh) => {
    const source = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
    const part = new THREE.BufferGeometry();
    // Compressed models store whole numbers, so read them through the attribute.
    for (const name of ["position", "normal"] as const) {
      const from = source.attributes[name]!;
      const values = new Float32Array(from.count * 3);
      for (let i = 0; i < from.count; i++) values.set([from.getX(i), from.getY(i), from.getZ(i)], i * 3);
      part.setAttribute(name, new THREE.BufferAttribute(values, 3));
    }
    const { r, g, b } = (mesh.material as THREE.MeshStandardMaterial).color;
    const colors = new Float32Array(source.attributes.position!.count * 3);
    for (let i = 0; i < colors.length; i += 3) colors.set([r, g, b], i);
    part.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    if (source !== mesh.geometry) source.dispose();
    return part.applyMatrix4(toRoot.clone().multiply(mesh.matrixWorld));
  });
  const geometry = mergeGeometries(parts, false);
  for (const part of parts) part.dispose();
  if (!geometry) return;
  const baked = new THREE.Mesh(geometry, material);
  baked.castShadow = found.some((mesh) => mesh.castShadow);
  baked.receiveShadow = found.some((mesh) => mesh.receiveShadow);
  for (const mesh of found) {
    if (!mesh.userData.keepGeometry) mesh.geometry.dispose();
    mesh.removeFromParent();
  }
  root.add(baked);
}
