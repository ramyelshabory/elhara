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

/** Turns a whole model into one shape that carries its colours. Pictures and glow are left out. */
export function flatten(root: THREE.Object3D): THREE.BufferGeometry | null {
  root.updateMatrixWorld(true);
  const toRoot = root.matrixWorld.clone().invert();
  const parts: THREE.BufferGeometry[] = [];
  const tint = new THREE.Color();
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh) || Array.isArray(node.material)) return;
    let shown = true;
    node.traverseAncestors((parent) => (shown &&= parent.visible));
    const look = node.material as THREE.MeshStandardMaterial;
    // Soft ground shadows are see-through planes, not part of the body.
    if (!shown || !node.visible || (look.transparent && look.type === "MeshBasicMaterial")) return;
    const source = node.geometry.index ? node.geometry.toNonIndexed() : (node.geometry as THREE.BufferGeometry);
    const { position, normal, color } = source.attributes;
    if (!position || !normal) return;
    const part = new THREE.BufferGeometry();
    const spots = new Float32Array(position.count * 3);
    const normals = new Float32Array(position.count * 3);
    const colors = new Float32Array(position.count * 3);
    for (let i = 0; i < position.count; i++) {
      spots.set([position.getX(i), position.getY(i), position.getZ(i)], i * 3);
      normals.set([normal.getX(i), normal.getY(i), normal.getZ(i)], i * 3);
      tint.copy(look.color);
      if (look.transparent) tint.multiplyScalar(0.28);
      if (color && look.vertexColors) tint.setRGB(color.getX(i), color.getY(i), color.getZ(i));
      tint.toArray(colors, i * 3);
    }
    part.setAttribute("position", new THREE.BufferAttribute(spots, 3));
    part.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
    part.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    parts.push(part.applyMatrix4(toRoot.clone().multiply(node.matrixWorld)));
  });
  const merged = parts.length ? mergeGeometries(parts, false) : null;
  for (const part of parts) part.dispose();
  return merged;
}

/** A lighter copy of a shape: corners inside one small cube become one corner, and flat triangles go away. */
export function thin(shape: THREE.BufferGeometry, cell: number): THREE.BufferGeometry {
  const from = shape.attributes.position!;
  const paint = shape.attributes.color!;
  const cubes = new Map<string, { x: number; y: number; z: number; n: number; id: number }>();
  const corner = (i: number) => {
    const [x, y, z] = [from.getX(i), from.getY(i), from.getZ(i)];
    const key = `${Math.round(x / cell)},${Math.round(y / cell)},${Math.round(z / cell)}`;
    let cube = cubes.get(key);
    if (!cube) cubes.set(key, (cube = { x: 0, y: 0, z: 0, n: 0, id: cubes.size }));
    cube.x += x;
    cube.y += y;
    cube.z += z;
    cube.n += 1;
    return cube;
  };
  const kept: Array<{ at: number; corners: [ReturnType<typeof corner>, ReturnType<typeof corner>, ReturnType<typeof corner>] }> = [];
  const seen = new Set<string>();
  for (let i = 0; i < from.count; i += 3) {
    const [a, b, c] = [corner(i), corner(i + 1), corner(i + 2)];
    if (a === b || b === c || a === c) continue;
    const low = Math.min(a.id, b.id, c.id);
    const key = (low === a.id ? [a, b, c] : low === b.id ? [b, c, a] : [c, a, b]).map((one) => one.id).join();
    if (seen.has(key)) continue;
    seen.add(key);
    kept.push({ at: i, corners: [a, b, c] });
  }
  const spots = new Float32Array(kept.length * 9);
  const colors = new Float32Array(kept.length * 9);
  kept.forEach(({ at, corners }, k) => {
    corners.forEach((one, j) => {
      spots.set([one.x / one.n, one.y / one.n, one.z / one.n], k * 9 + j * 3);
      colors.set([paint.getX(at + j), paint.getY(at + j), paint.getZ(at + j)], k * 9 + j * 3);
    });
  });
  const light = new THREE.BufferGeometry();
  light.setAttribute("position", new THREE.BufferAttribute(spots, 3));
  light.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  light.computeVertexNormals();
  return light;
}

/**
 * Cuts the big still meshes under `root` into pieces of about `size` meters.
 * Each piece has its own bounds, so the renderer skips every one that is out of view or too far.
 */
export function chunkMeshes(root: THREE.Object3D, size: number, skip: Iterable<THREE.Object3D> = []) {
  const left = new Set(skip);
  const found: THREE.Mesh[] = [];
  const visit = (obj: THREE.Object3D) => {
    if (left.has(obj)) return;
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh && !(mesh as THREE.InstancedMesh).isInstancedMesh && !Array.isArray(mesh.material) && !mesh.userData.keepGeometry && mesh.children.length === 0) found.push(mesh);
    for (const child of obj.children) visit(child);
  };
  visit(root);
  let pieces = 0;
  for (const mesh of found) {
    const source = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
    const spots = source.attributes.position!;
    const groups = new Map<string, number[]>();
    for (let i = 0; i < spots.count; i += 3) {
      const x = (spots.getX(i) + spots.getX(i + 1) + spots.getX(i + 2)) / 3;
      const z = (spots.getZ(i) + spots.getZ(i + 1) + spots.getZ(i + 2)) / 3;
      const key = `${Math.round(x / size)},${Math.round(z / size)}`;
      const list = groups.get(key);
      if (list) list.push(i);
      else groups.set(key, [i]);
    }
    if (groups.size > 1) {
      for (const list of groups.values()) {
        const part = new THREE.BufferGeometry();
        for (const [name, from] of Object.entries(source.attributes)) {
          const wide = from.itemSize;
          const Values = (from.array as Float32Array).constructor as new (length: number) => Float32Array;
          const to = new Values(list.length * 3 * wide);
          list.forEach((at, k) => to.set((from.array as Float32Array).subarray(at * wide, (at + 3) * wide), k * 3 * wide));
          part.setAttribute(name, new THREE.BufferAttribute(to, wide, from.normalized));
        }
        const piece = new THREE.Mesh(part, mesh.material);
        piece.position.copy(mesh.position);
        piece.quaternion.copy(mesh.quaternion);
        piece.scale.copy(mesh.scale);
        piece.castShadow = mesh.castShadow;
        piece.receiveShadow = mesh.receiveShadow;
        mesh.parent!.add(piece);
        pieces++;
      }
      mesh.removeFromParent();
      mesh.geometry.dispose();
    }
    if (source !== mesh.geometry) source.dispose();
  }
  return pieces;
}
