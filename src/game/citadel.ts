import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ball, block, painted } from "./giza.ts";

const STONE = 0xd8bd8c;
const PALE = 0xe9ddc4;
const LEAD = 0xaeb6ba;

function tube(top: number, low: number, high: number, x: number, y: number, z: number, hex: number, sides = 12, shade = 1) {
  const shape = new THREE.CylinderGeometry(top, low, high, sides);
  shape.translate(x, y, z);
  return painted(shape, hex, shade);
}

/** The Citadel on its rock: round towers, a crenellated wall, and the mosque with its domes and two thin minarets. Local x looks along the road, and z at it. */
export function buildCitadel() {
  const parts: THREE.BufferGeometry[] = [];
  // The rock, in three rough steps.
  for (const [w, d, y, h, tint] of [[104, 54, 3, 7, 0xc2a06c], [92, 46, 8, 5, 0xcdab77], [84, 40, 11, 3, 0xd3b380]] as const) parts.push(block(w, h, d, 0, y, 0, tint));
  const base = 12.4;
  const high = 7.5;
  // Walls with teeth, and towers between them.
  for (const [x, z, w, d] of [[0, 18, 78, 1.8], [0, -18, 78, 1.8], [-39, 0, 1.8, 36], [39, 0, 1.8, 36]] as const) {
    parts.push(block(w, high, d, x, base + high / 2, z, STONE));
    const along = w > d;
    for (let k = -Math.floor((along ? w : d) / 5); k <= Math.floor((along ? w : d) / 5); k++) parts.push(block(along ? 1.3 : 1.9, 0.9, along ? 1.9 : 1.3, x + (along ? k * 2.5 : 0), base + high + 0.45, z + (along ? 0 : k * 2.5), STONE, 1.05));
  }
  for (const [x, z, r] of [[-39, 18, 4.6], [39, 18, 4.6], [-14, 19, 3.8], [13, 19, 3.8], [-39, -18, 4.2], [39, -18, 4.2]] as const) {
    parts.push(tube(r * 0.94, r, high + 2.4, x, base + (high + 2.4) / 2, z, STONE, 14, 0.96));
    for (let k = 0; k < 9; k++) parts.push(block(1, 0.9, 1, x + Math.cos((k / 9) * 6.283) * r * 0.82, base + high + 2.8, z + Math.sin((k / 9) * 6.283) * r * 0.82, STONE, 1.05));
  }
  // The mosque: a square hall, half domes that climb to the great one, and four small ones on the corners.
  const floor = base + 3;
  parts.push(block(25, 13, 25, 2, floor + 6.5, -4, PALE));
  for (let row = 0; row < 2; row++) for (let k = -3; k <= 3; k++) parts.push(block(1.5, 2.4, 0.3, 2 + k * 3.2, floor + 4 + row * 5, 8.6, 0x6a5f50));
  for (const [x, z] of [[2, 8.5], [2, -16.5], [-10.5, -4], [14.5, -4]] as const) parts.push(ball(6.8, 2 + (x - 2) * 0.6, floor + 13, -4 + (z + 4) * 0.6, LEAD, 1, 0.8, 1));
  parts.push(tube(7.4, 7.8, 3.4, 2, floor + 16.4, -4, PALE, 18));
  parts.push(ball(7.6, 2, floor + 18, -4, LEAD, 1, 0.86, 1), tube(0.1, 0.25, 3.4, 2, floor + 26, -4, 0xd8a83c, 6));
  for (const [x, z] of [[-9, 7], [13, 7], [-9, -15], [13, -15]] as const) parts.push(tube(2.5, 2.7, 2.4, x, floor + 13.8, z, PALE, 12), ball(2.6, x, floor + 15, z, LEAD, 1, 0.9, 1));
  for (const x of [-13.5, 17.5]) {
    parts.push(block(3.6, 15, 3.6, x, floor + 7.5, 10, PALE, 0.98));
    parts.push(tube(1.15, 1.35, 23, x, floor + 26.5, 10, PALE, 10));
    for (const y of [23, 32]) parts.push(tube(1.9, 1.5, 0.9, x, floor + y, 10, PALE, 12, 0.94));
    parts.push(tube(0.05, 1.3, 6.6, x, floor + 41, 10, LEAD, 10));
  }
  const shape = mergeGeometries(parts)!;
  for (const part of parts) part.dispose();
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94 });
  const mesh = new THREE.Mesh(shape, material);
  return { mesh, owned: [shape, material] };
}
