import * as THREE from "three";
import { mergeStatic } from "./merge-static.ts";

type Paint = (color: number, rough?: number, metal?: number) => THREE.Material;
type V = [number, number, number];

/** Where things are in the trike's own file, whose front is +z: half the width of the box, its two ends, its floor and its edge. */
const BOX = { half: 0.72, back: -1.71, front: -0.16, floor: 0.74, edge: 1.11 } as const;
const WHEEL = 0.362;

/**
 * The small things of a real work trike, on top of its model: the name on the box, hinges and latches, a square headlight,
 * a bar around the engine and knobs on the tyres. It changes nothing in how the trike drives or what it carries.
 */
export function trikeTrim(paint: Paint, words: { side: THREE.Material; back: THREE.Material }, lamp: THREE.Material) {
  const body = new THREE.Group();
  const fork = new THREE.Group();
  const tread = new THREE.Group();
  const add = (group: THREE.Group, geometry: THREE.BufferGeometry, material: THREE.Material, at: V, turn?: V) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...at);
    if (turn) mesh.rotation.set(...turn);
    mesh.castShadow = true;
    group.add(mesh);
  };
  const black = paint(0x17181b, 0.5, 0.3);
  const chrome = paint(0xd3d7dc, 0.2, 0.85);
  const steel = paint(0x6d737b, 0.45, 0.55);
  const rubber = paint(0x1b1b1d, 0.92);

  const long = BOX.front - BOX.back;
  for (const side of [-1, 1]) {
    const x = side * BOX.half;
    // The name, painted on the panel between its two strips.
    add(body, new THREE.PlaneGeometry(0.66, 0.2), words.side, [x + side * 0.032, 0.965, BOX.back + long * 0.5], [0, (side * Math.PI) / 2, 0]);
    for (let i = 0; i < 3; i++) add(body, new THREE.BoxGeometry(0.045, 0.035, 0.07), steel, [x + side * 0.01, BOX.floor + 0.01, BOX.back + long * (0.16 + i * 0.34)]);
    for (const z of [BOX.back + 0.05, BOX.front - 0.06]) add(body, new THREE.BoxGeometry(0.035, 0.085, 0.032), steel, [x + side * 0.016, BOX.edge - 0.08, z]);
    // The bar that saves the engine, and the driver's leg, when it falls over.
    const bar = new THREE.CatmullRomCurve3([[0.13, 0.42, 0.72], [0.33, 0.46, 0.68], [0.39, 0.62, 0.6], [0.36, 0.8, 0.55], [0.15, 0.88, 0.58]].map(([a, b, c]) => new THREE.Vector3(side * a!, b, c)));
    add(body, new THREE.TubeGeometry(bar, 14, 0.021, 7), black, [0, 0, 0]);
  }
  // A board on the back of the frame, for whoever drives behind.
  add(body, new THREE.BoxGeometry(0.62, 0.4, 0.035), black, [0, 1.42, BOX.front - 0.055]);
  add(body, new THREE.PlaneGeometry(0.56, 0.34), words.back, [0, 1.42, BOX.front - 0.075], [0, Math.PI, 0]);

  // The headlight sits on the fork and turns with it.
  add(fork, new THREE.BoxGeometry(0.31, 0.25, 0.1), black, [0, 0.62, -0.075]);
  add(fork, new THREE.BoxGeometry(0.27, 0.21, 0.03), chrome, [0, 0.62, -0.02]);
  add(fork, new THREE.BoxGeometry(0.235, 0.175, 0.02), lamp, [0, 0.62, 0.002]);

  const knobs = 18;
  for (let i = 0; i < knobs; i++)
    for (const side of [-1, 1]) {
      const a = ((i + (side > 0 ? 0.5 : 0)) / knobs) * Math.PI * 2;
      add(tread, new THREE.BoxGeometry(0.06, 0.02, 0.055), rubber, [side * 0.042, Math.cos(a) * WHEEL, Math.sin(a) * WHEEL], [a, 0, 0]);
    }
  for (const group of [body, fork, tread]) mergeStatic(group);
  return { body, fork, tread };
}
