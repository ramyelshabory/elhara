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
