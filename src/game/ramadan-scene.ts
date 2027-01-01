import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

type Paint = (color: number, rough?: number, metal?: number) => THREE.Material;
type Point = { x: number; z: number; rx: number; rz: number; yaw: number };
type Owned = { dispose(): void };

const GLASS = [0xff5a3c, 0xffc23a, 0x35c46a, 0x3aa0ff, 0xe65ad0];
const CLOTH = [0xc8302b, 0xf6f1e4, 0x1f6f8f, 0xf2b632, 0x2f7d4a];

/** A فانوس in two parts: the coloured glass, and the brass around it. One meter tall, hanging from y 0. */
function lanternParts() {
  const plain = (geometry: THREE.BufferGeometry, y: number) => {
    geometry.deleteAttribute("uv");
    geometry.translate(0, y, 0);
    return geometry;
  };
  const glass = mergeGeometries([plain(new THREE.CylinderGeometry(0.3, 0.2, 0.46, 6), -0.56)])!;
  const brass = mergeGeometries([
    plain(new THREE.TorusGeometry(0.07, 0.02, 5, 10), -0.05),
    plain(new THREE.ConeGeometry(0.32, 0.24, 6), -0.22),
    plain(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 6), -0.35),
    plain(new THREE.CylinderGeometry(0.22, 0.26, 0.06, 6), -0.81),
    plain(new THREE.ConeGeometry(0.1, 0.14, 6).rotateX(Math.PI), -0.91),
  ])!;
  return { glass, brass };
}

/** Lanterns and cloth flags on lines across the street. */
export function buildRamadan(length: number, half: number, at: (s: number) => Point, skip: (s: number) => boolean) {
  const group = new THREE.Group();
  const { glass, brass } = lanternParts();
  const light = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const metal = new THREE.MeshStandardMaterial({ color: 0xc9973a, roughness: 0.35, metalness: 0.6 });
  const rope = new THREE.LineBasicMaterial({ color: 0x3a3028 });
  const cloth = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide });
  const spots: Array<{ x: number; y: number; z: number; yaw: number; size: number; color: number }> = [];
  const ropes: number[] = [];
  const flags: number[] = [];
  const inks: number[] = [];
  const reach = half + 2.5;
  const tint = new THREE.Color();
  const gap = length / Math.max(1, Math.round(length / 20));
  for (let line = 0; line < Math.round(length / gap); line++) {
    const s = (line + 0.5) * gap;
    if (skip(s)) continue;
    const p = at(s);
    const spot = (t: number) => {
      const o = (t * 2 - 1) * reach;
      return [p.x + p.rx * o, 6.5 - Math.sin(t * Math.PI) * 0.7, p.z + p.rz * o] as const;
    };
    const parts = 16;
    for (let k = 0; k < parts; k++) {
      const a = spot(k / parts);
      const b = spot((k + 1) / parts);
      ropes.push(...a, ...b);
      // Lines take turns: one carries many flags, the next more lanterns.
      if (line % 2 && k % 4 === 0) continue;
      const c = spot((k + 0.84) / parts);
      const mid = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 - 0.44, (a[2] + c[2]) / 2];
      flags.push(...a, ...mid, ...c);
      tint.setHex(CLOTH[(k + line) % CLOTH.length]!);
      for (let i = 0; i < 3; i++) inks.push(tint.r, tint.g, tint.b);
    }
    const count = line % 2 ? 6 : 4;
    for (let k = 0; k < count; k++) {
      const [x, y, z] = spot((k + 0.5) / count);
      spots.push({ x, y, z, yaw: p.yaw, size: 0.9, color: GLASS[(line + k) % GLASS.length]! });
    }
    const [x, y, z] = spot(0.5);
    if (!(line % 2)) spots.push({ x, y, z, yaw: p.yaw, size: 1.6, color: GLASS[line % GLASS.length]! });
  }
  const lit = new THREE.InstancedMesh(glass, light, spots.length);
  const frames = new THREE.InstancedMesh(brass, metal, spots.length);
  const pose = new THREE.Object3D();
  spots.forEach((spot, i) => {
    pose.position.set(spot.x, spot.y, spot.z);
    pose.rotation.y = spot.yaw;
    pose.scale.setScalar(spot.size);
    pose.updateMatrix();
    lit.setMatrixAt(i, pose.matrix);
    frames.setMatrixAt(i, pose.matrix);
    lit.setColorAt(i, tint.setHex(spot.color));
  });
  const ropeShape = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(ropes, 3));
  const flagShape = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(flags, 3)).setAttribute("color", new THREE.Float32BufferAttribute(inks, 3));
  flagShape.computeVertexNormals();
  group.add(lit, frames, new THREE.LineSegments(ropeShape, rope), new THREE.Mesh(flagShape, cloth));
  const owned: Owned[] = [glass, brass, light, metal, rope, cloth, ropeShape, flagShape, lit, frames];
  return { group, owned, lanterns: spots.length, glow: (night: number) => light.color.setScalar(0.9 + night * 0.55) };
}

/** Lanterns to drive through. They float over the road, and turn so they catch the eye. */
export function makePickups(count: number) {
  const group = new THREE.Group();
  const { glass, brass } = lanternParts();
  const ring = new THREE.RingGeometry(0.5, 0.72, 24).rotateX(-Math.PI / 2);
  const metal = new THREE.MeshStandardMaterial({ color: 0xe0ac45, roughness: 0.3, metalness: 0.5, emissive: 0x5a3c08, emissiveIntensity: 0.7 });
  const halo = new THREE.MeshBasicMaterial({ color: 0xffd35c, transparent: true, opacity: 0.55, depthWrite: false });
  const owned: Owned[] = [glass, brass, ring, metal, halo];
  const items = Array.from({ length: count }, (_, i) => {
    const light = new THREE.MeshBasicMaterial({ color: new THREE.Color(GLASS[i % GLASS.length]!).multiplyScalar(1.25) });
    owned.push(light);
    const root = new THREE.Group();
    const lamp = new THREE.Group();
    lamp.add(new THREE.Mesh(glass, light), new THREE.Mesh(brass, metal));
    const mark = new THREE.Mesh(ring, halo);
    mark.position.y = 0.05;
    root.add(lamp, mark);
    group.add(root);
    return { root, lamp, s: 0, side: 0, x: 0, z: 0, taken: false };
  });
  return {
    group,
    items,
    move(time: number) {
      items.forEach((item, i) => {
        item.root.visible = !item.taken;
        item.lamp.position.y = 1.75 + Math.sin(time * 2.4 + i) * 0.12;
        item.lamp.rotation.y = time * 1.6 + i;
      });
    },
    dispose: () => owned.forEach((item) => item.dispose()),
  };
}

/** Patterned tent cloth for the free tables. */
export function tentCloth() {
  const board = document.createElement("canvas");
  board.width = 512;
  board.height = 128;
  const g = board.getContext("2d");
  if (!g) return null;
  g.fillStyle = "#b3262a";
  g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 4; i++) {
    const x = i * 128 + 64;
    g.fillStyle = "#12476b";
    g.fillRect(x - 54, 14, 108, 100);
    g.fillStyle = "#f4ead2";
    for (const turn of [0, Math.PI / 4]) {
      g.save();
      g.translate(x, 64);
      g.rotate(turn);
      g.fillRect(-26, -26, 52, 52);
      g.restore();
    }
    g.fillStyle = "#e0a52e";
    g.beginPath();
    g.arc(x, 64, 15, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = "#e0a52e";
  g.fillRect(0, 4, 512, 5);
  g.fillRect(0, 119, 512, 5);
  const map = new THREE.CanvasTexture(board);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

/** A free iftar table under a tent on the sidewalk. It runs along z. */
export function iftarTable(paint: Paint, bulbMat: THREE.Material, cloth: THREE.Material) {
  const group = new THREE.Group();
  const shiny: THREE.Object3D[] = [];
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    if (material === bulbMat || material === cloth) shiny.push(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number, color: number, x: number, y: number, z: number, rough = 0.8) => add(new THREE.BoxGeometry(w, h, d), paint(color, rough), x, y, z);

  for (const x of [-0.72, 0.72]) for (const z of [-2, 2]) box(0.07, 2.4, 0.07, 0x6a4a2c, x, 1.2, z);
  add(new THREE.BoxGeometry(1.66, 0.07, 4.3), paint(0xb3262a, 0.9), 0, 2.44, 0);
  for (const side of [-1, 1]) {
    const edge = add(new THREE.PlaneGeometry(4.3, 0.62), cloth, side * 0.84, 2.18, 0);
    edge.rotation.y = (side * Math.PI) / 2;
  }
  box(0.72, 0.06, 3.7, 0xf6f1e4, 0, 0.78, 0);
  for (const x of [-0.37, 0.37]) box(0.02, 0.26, 3.7, 0xc8302b, x, 0.66, 0);
  for (const z of [-1.6, 1.6]) box(0.5, 0.76, 0.08, 0x6a4a2c, 0, 0.38, z);
  for (const x of [-0.66, 0.66]) box(0.26, 0.42, 3.4, 0x8a5a34, x, 0.21, 0);
  const meals = [0xd98a3a, 0x5f8f3e, 0xe9c46a, 0xa63d2a];
  for (let i = 0; i < 7; i++) {
    const z = -1.5 + i * 0.5;
    for (const x of [-0.2, 0.2]) {
      add(new THREE.CylinderGeometry(0.13, 0.1, 0.03, 10), paint(0xffffff, 0.4), x, 0.825, z);
      add(new THREE.SphereGeometry(0.085, 8, 5), paint(meals[(i + (x > 0 ? 1 : 0)) % 4]!, 0.7), x, 0.85, z).scale.y = 0.6;
    }
    // Hibiscus and apricot, one jug after the other.
    if (i % 2) add(new THREE.CylinderGeometry(0.06, 0.075, 0.26, 8), paint(i % 4 === 1 ? 0x8e1230 : 0xf08a24, 0.25), 0, 0.94, z);
  }
  for (const z of [-1.4, 0, 1.4]) add(new THREE.CylinderGeometry(0.1, 0.07, 0.2, 6), bulbMat, 0, 2.1, z);
  group.userData.shiny = shiny;
  return group;
}
