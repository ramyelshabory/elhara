import * as THREE from "three";
import { MICRO_SEATS } from "./micro.ts";

type Paint = (color: number, rough?: number, metal?: number) => THREE.Material;
type V = [number, number, number];

/** Where people step in, and where the caller hangs on. Front is -z, the door is on the right. */
export const MICRO_DOOR: V = [0.95, 0.4, -0.62];
export const CALLER_SPOT: V = [0.84, 0.36, -0.2];
const FLOOR = 0.46;
const ROOF = 1.84;
const HALF = 0.8;

/** Four rows of three. */
export function microSeat(seat: number): V {
  return [((seat % 3) - 1) * 0.47, FLOOR + 0.3, -0.42 + Math.floor(seat / 3) * 0.6];
}

/** The white microbus of every Egyptian street: a short sloping nose, a blue band and one sliding door. */
export function buildMicroModel(gloss: THREE.Material, band: THREE.Material, glass: THREE.Material, paint: Paint) {
  const body = new THREE.Group();
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, at: V, turn?: V, into: THREE.Object3D = body) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...at);
    if (turn) mesh.rotation.set(...turn);
    mesh.castShadow = mesh.receiveShadow = true;
    into.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number, material: THREE.Material, at: V, turn?: V, into?: THREE.Object3D) => add(new THREE.BoxGeometry(w, h, d), material, at, turn, into);
  const black = paint(0x1a1b1e, 0.6, 0.1);
  const chrome = paint(0xcfd3d8, 0.25, 0.8);
  const seatMat = paint(0x34506e, 0.8);
  const lamp = paint(0xfff3cf, 0.2);
  const amber = paint(0xff9a1f, 0.4);
  const red = paint(0xb3201c, 0.35);

  box(1.56, 0.08, 4.1, black, [0, FLOOR - 0.04, 0.05]);
  const [doorFront, doorBack] = [-1.02, -0.2];
  for (const x of [-HALF, HALF]) {
    const spans: Array<[number, number]> = x > 0 ? [[-1.95, doorFront], [doorBack, 2.15]] : [[-1.95, 2.15]];
    for (const [from, to] of spans) {
      box(0.06, 0.62, to - from, gloss, [x, FLOOR + 0.17, (from + to) / 2]);
      box(0.07, 0.15, to - from, band, [x, FLOOR + 0.26, (from + to) / 2]);
    }
    box(0.06, 0.17, 3.7, gloss, [x, ROOF - 0.06, 0.32]);
    for (const z of [doorFront, doorBack, 0.6, 1.38, 2.12]) box(0.06, 0.92, 0.08, gloss, [x, FLOOR + 0.92, z]);
    // The front pillar leans back with the glass.
    box(0.07, 1.02, 0.08, gloss, [x, FLOOR + 0.92, -1.66], [0.42, 0, 0]);
  }
  const roof = add(new THREE.CylinderGeometry(HALF + 0.03, HALF + 0.03, 3.72, 18, 1, false, -Math.PI / 2, Math.PI), gloss, [0, ROOF, 0.32], [-Math.PI / 2, 0, 0]);
  roof.scale.set(1, 1, 0.16);
  // Nose: a low sloping bonnet under a big raked windscreen.
  box(1.6, 0.5, 0.42, gloss, [0, FLOOR + 0.12, -2.02]);
  box(1.56, 0.08, 0.46, gloss, [0, FLOOR + 0.43, -1.98], [-0.34, 0, 0]);
  box(1.62, 0.12, 0.44, band, [0, FLOOR + 0.26, -2.02]);
  add(new THREE.PlaneGeometry(1.48, 1.02), glass, [0, FLOOR + 0.93, -1.68], [0.42, Math.PI, 0]);
  box(1.6, 0.13, 0.12, gloss, [0, ROOF - 0.03, -1.44]);
  box(0.76, 0.14, 0.03, black, [0, FLOOR + 0.1, -2.24]);
  for (let i = -1; i <= 1; i++) box(0.72, 0.016, 0.04, chrome, [0, FLOOR + 0.1 + i * 0.045, -2.245]);
  for (const x of [-0.6, 0.6]) {
    box(0.3, 0.17, 0.05, lamp, [x, FLOOR + 0.11, -2.22]);
    box(0.1, 0.17, 0.06, amber, [x * 1.24, FLOOR + 0.11, -2.2]);
    box(0.04, 0.05, 0.2, black, [x * 1.48, FLOOR + 0.72, -1.76]);
    box(0.06, 0.24, 0.15, black, [x * 1.56, FLOOR + 0.74, -1.84]);
    box(0.12, 0.34, 0.05, red, [x * 1.2, FLOOR + 0.24, 2.2]);
  }
  for (const z of [-2.27, 2.24]) box(1.6, 0.14, 0.12, black, [0, FLOOR - 0.16, z]);
  // Back door with its glass.
  box(1.6, 0.6, 0.08, gloss, [0, FLOOR + 0.16, 2.15]);
  box(1.6, 0.2, 0.08, gloss, [0, ROOF - 0.08, 2.15]);
  add(new THREE.PlaneGeometry(1.44, 0.7), glass, [0, FLOOR + 0.82, 2.17]);
  // Luggage rails.
  for (const x of [-0.6, 0.6]) box(0.03, 0.03, 2.5, chrome, [x, ROOF + 0.22, 0.7]);
  for (const z of [-0.5, 0.3, 1.1, 1.9]) box(1.23, 0.03, 0.03, chrome, [0, ROOF + 0.22, z]);
  for (let seat = 0; seat < MICRO_SEATS; seat++) {
    const [x, , z] = microSeat(seat);
    box(0.44, 0.09, 0.36, seatMat, [x, FLOOR + 0.26, z]);
    box(0.44, 0.46, 0.07, seatMat, [x, FLOOR + 0.5, z + 0.2], [0.12, 0, 0]);
  }
  box(0.46, 0.09, 0.4, seatMat, [-0.4, FLOOR + 0.26, -1.16]);
  box(0.46, 0.5, 0.08, seatMat, [-0.4, FLOOR + 0.52, -0.94], [0.1, 0, 0]);
  box(1.46, 0.3, 0.26, black, [0, FLOOR + 0.42, -1.74]);
  add(new THREE.TorusGeometry(0.18, 0.022, 6, 16), black, [-0.4, FLOOR + 0.62, -1.54], [0.9, 0, 0]);
  // The step the caller stands on, and his handle.
  box(0.2, 0.05, 0.8, black, [0.86, FLOOR - 0.14, -0.61]);

  const leaf = new THREE.Group();
  box(0.05, 0.62, 0.78, gloss, [0, 0.31, 0], undefined, leaf);
  box(0.06, 0.15, 0.78, band, [0, 0.4, 0], undefined, leaf);
  box(0.05, 0.1, 0.78, gloss, [0, 1.38, 0], undefined, leaf);
  for (const edge of [-0.36, 0.36]) box(0.05, 0.8, 0.06, gloss, [0, 0.96, edge], undefined, leaf);
  leaf.position.set(0.83, FLOOR - 0.12, -0.61);
  const doors = [{ leaf, shut: -0.61, way: 1, slide: 0.84 }];

  const wheels = [
    [-0.7, -1.42],
    [0.7, -1.42],
    [-0.7, 1.42],
    [0.7, 1.42],
  ].map(([x, z]) => {
    const pivot = new THREE.Group();
    pivot.position.set(x!, 0.31, z!);
    const round = (radius: number, width: number, sides: number, material: THREE.Material) => add(new THREE.CylinderGeometry(radius, radius, width, sides).rotateZ(Math.PI / 2), material, [0, 0, 0], undefined, pivot);
    round(0.31, 0.22, 18, black);
    round(0.18, 0.235, 14, chrome);
    round(0.06, 0.26, 8, black);
    return { pivot, radius: 0.31 };
  });
  return { body, doors, wheels };
}
