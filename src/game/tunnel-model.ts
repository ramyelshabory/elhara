import * as THREE from "three";
import { LAMP_GAP, SPRING, VAULT, WALL, type Tube } from "./tunnel.ts";

type Spot = { x: number; z: number; rx: number; rz: number; tx: number; tz: number; yaw: number };
/** Strips of the wall from the curb up: height where each ends, and its paint. */
const TILES: ReadonlyArray<readonly [y: number, color: number]> = [[0.9, 0x6b6f72], [1.05, 0xf0b429], [2.35, 0xe9dfc8], [2.55, 0x2f7d6b], [SPRING, 0xe9dfc8]];
const CONCRETE = 0x8b8579;
const ARCH = 10;

/** The tubes with their lamps, and a stone face around each portal. Their light is painted in, so it costs the phone nothing. */
export function buildTunnel(tubes: readonly Tube[], half: number, at: (s: number) => Spot) {
  const group = new THREE.Group();
  const owned: Array<{ dispose: () => void }> = [];
  const keep = <T extends { dispose: () => void }>(item: T) => (owned.push(item), item);
  const wide = half + WALL;
  const shell = keep(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false }));
  const pool = keep(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  /** From outside the floor lies in the dark. Inside, the real lights are down and this is not needed. */
  const shade = keep(new THREE.MeshBasicMaterial({ color: 0x1a140d, transparent: true, opacity: 0.66, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  const lampMat = keep(new THREE.MeshBasicMaterial({ color: 0xffe2a8, fog: false }));
  const steel = keep(new THREE.MeshStandardMaterial({ color: 0x7d8388, roughness: 0.5, metalness: 0.4 }));
  const stone = keep(new THREE.MeshStandardMaterial({ color: 0xcdb78f, roughness: 0.95 }));
  const trim = keep(new THREE.MeshStandardMaterial({ color: 0xe6d6b4, roughness: 0.9 }));
  const exit = keep(new THREE.MeshBasicMaterial({ color: 0x35c779, fog: false }));
  const lamps: Array<{ x: number; z: number }> = [];
  const ink = new THREE.Color();

  // Across the vault: each strip is its own pair of points, so its edge stays sharp.
  const strips: Array<readonly [a: readonly [number, number], b: readonly [number, number], color: number, glow: number]> = [];
  for (const side of [-1, 1]) {
    let low = 0;
    for (const [y, color] of TILES) {
      strips.push([[side * wide, low], [side * wide, y], color, 0.55 + y * 0.13]);
      low = y;
    }
  }
  const vault = (k: number): [number, number] => {
    const turn = (k / ARCH) * Math.PI;
    return [-Math.cos(turn) * wide, SPRING + Math.sin(turn) * (VAULT - SPRING)];
  };
  for (let k = 0; k < ARCH; k++) strips.push([vault(k), vault(k + 1), CONCRETE, k === 2 || k === ARCH - 3 ? 1.15 : k === 0 || k === ARCH - 1 ? 0.95 : 0.62]);

  /** Brightest under a lamp. */
  const light = (s: number) => 0.5 + 0.5 * Math.cos((s / LAMP_GAP) * Math.PI * 2);
  const mesh = (rows: number[], build: (s: number, put: (off: number, y: number, r: number, g: number, b: number) => void) => void, material: THREE.Material) => {
    const spots: number[] = [];
    const inks: number[] = [];
    let each = 0;
    for (const s of rows) {
      const p = at(s);
      const start = spots.length;
      build(s, (off, y, r, g, b) => {
        spots.push(p.x + p.rx * off, y, p.z + p.rz * off);
        inks.push(r, g, b);
      });
      each = (spots.length - start) / 3;
    }
    const order: number[] = [];
    for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < each; k += 2) {
      const a = i * each + k;
      order.push(a, a + 1, a + each, a + 1, a + each + 1, a + each);
    }
    const geo = keep(new THREE.BufferGeometry());
    geo.setAttribute("position", new THREE.Float32BufferAttribute(spots, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(inks, 3));
    geo.setIndex(order);
    group.add(new THREE.Mesh(geo, material));
  };

  const long = Math.max(0, ...tubes.map((tube) => tube.to - tube.from));
  const count = Math.floor(long / LAMP_GAP) * 2 * tubes.length;
  const bulbs = new THREE.InstancedMesh(keep(new THREE.BoxGeometry(0.34, 0.1, 1.9)), lampMat, count);
  const fans = new THREE.InstancedMesh(keep(new THREE.CylinderGeometry(0.34, 0.34, 2.4, 12).rotateX(Math.PI / 2)), steel, 12 * tubes.length);
  const doors = new THREE.InstancedMesh(keep(new THREE.BoxGeometry(0.06, 0.34, 0.9)), exit, 8 * tubes.length);
  const dummy = new THREE.Object3D();
  const place = (into: THREE.InstancedMesh, n: number, s: number, off: number, y: number, lean = 0) => {
    const p = at(s);
    dummy.position.set(p.x + p.rx * off, y, p.z + p.rz * off);
    dummy.rotation.set(0, p.yaw, lean, "YXZ");
    dummy.updateMatrix();
    into.setMatrixAt(n, dummy.matrix);
    return dummy.position;
  };
  let [bulb, fan, door] = [0, 0, 0];

  for (const { from, to } of tubes) {
    // Pieces of sixty meters, so what is behind the driver is not drawn.
    for (let start = from; start < to - 1; start += 60) {
      const end = Math.min(to, start + 60);
      const rows = Array.from({ length: Math.ceil((end - start) / 2) + 1 }, (_, i) => Math.min(end, start + i * 2));
      mesh(rows, (s, put) => {
        const shine = 0.34 + 0.5 * light(s - from);
        for (const [a, b, color, glow] of strips) {
          ink.setHex(color).multiplyScalar(shine * glow);
          // Sodium lamps: the blue goes first.
          put(a[0], a[1], ink.r * 1.06, ink.g * 0.92, ink.b * 0.72);
          put(b[0], b[1], ink.r * 1.06, ink.g * 0.92, ink.b * 0.72);
        }
      }, shell);
      mesh(rows, (s, put) => {
        const shine = 0.035 + 0.16 * light(s - from);
        for (const [a, b] of [[-half, 0], [0, half]] as const) for (const off of [a, b]) {
          const fall = Math.abs(off) < 0.1 ? 1 : 0.55;
          put(off, 0.15, shine * fall, shine * fall * 0.74, shine * fall * 0.4);
        }
      }, pool);
      mesh(rows, (_, put) => {
        put(-wide, 0.14, 1, 1, 1);
        put(wide, 0.14, 1, 1, 1);
      }, shade);
    }
    for (let s = from + LAMP_GAP; s < to - 2; s += LAMP_GAP) {
      for (const side of [-1, 1]) place(bulbs, bulb++, s, side * wide * 0.66, VAULT - 0.9, side * 0.62);
      const p = at(s);
      lamps.push({ x: p.x, z: p.z });
    }
    for (let s = from + 40; s < to - 30; s += 56) for (const off of [-1.1, 1.1]) if (fan < fans.instanceMatrix.count) place(fans, fan++, s, off, VAULT - 0.62);
    for (let s = from + 28; s < to - 20; s += 50) if (door < doors.instanceMatrix.count) place(doors, door++, s, wide - 0.06, 2.9);

    // The face of the portal: a wall with the same arch cut out of it, and a thick stone edge.
    for (const [s, out] of [[from, -1], [to, 1]] as const) {
      const p = at(s);
      const face = new THREE.Shape();
      face.moveTo(-wide - 9, -0.2);
      face.lineTo(-wide - 9, 7.6).lineTo(-wide - 5, 9.4).lineTo(wide + 5, 9.4).lineTo(wide + 9, 7.6).lineTo(wide + 9, -0.2).lineTo(wide, -0.2);
      for (let k = ARCH; k >= 0; k--) face.lineTo(...vault(k));
      face.lineTo(-wide, -0.2);
      const front = new THREE.Mesh(keep(new THREE.ExtrudeGeometry(face, { depth: 1.2, bevelEnabled: false })), stone);
      const edge = new THREE.Shape();
      edge.moveTo(-wide - 0.7, 0);
      for (let k = 0; k <= ARCH; k++) edge.lineTo(vault(k)[0] * (1 + 0.7 / wide), vault(k)[1] + 0.7 * Math.sin((k / ARCH) * Math.PI));
      edge.lineTo(wide + 0.7, 0).lineTo(wide, 0);
      for (let k = ARCH; k >= 0; k--) edge.lineTo(...vault(k));
      edge.lineTo(-wide, 0);
      const ring = new THREE.Mesh(keep(new THREE.ExtrudeGeometry(edge, { depth: 0.5, bevelEnabled: false })), trim);
      // Local z points back along the road; the face looks out of the tunnel.
      for (const [part, deep] of [[front, out < 0 ? -1.2 : 0], [ring, out < 0 ? 0 : -0.5]] as const) {
        part.position.set(p.x, 0, p.z);
        part.rotation.y = p.yaw;
        part.translateZ(deep);
        part.receiveShadow = true;
        group.add(part);
      }
    }
  }
  bulbs.count = bulb;
  fans.count = fan;
  doors.count = door;
  for (const many of [bulbs, fans, doors]) {
    many.computeBoundingSphere();
    group.add(many);
  }
  return { group, owned, lamps, darken: (gloom: number) => void (shade.opacity = (1 - gloom) * 0.66) };
}
