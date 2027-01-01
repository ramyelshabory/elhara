import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

type V = [number, number, number];

/** Collects shapes in many colours into one geometry. */
function sculpt() {
  const parts: THREE.BufferGeometry[] = [];
  const tint = new THREE.Color();
  const add = (geometry: THREE.BufferGeometry, color: number, at: V = [0, 0, 0], turn: V = [0, 0, 0]) => {
    const part = geometry.index ? geometry.toNonIndexed() : geometry;
    part.deleteAttribute("uv");
    part.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...turn)).setPosition(...at));
    tint.setHex(color);
    const count = part.attributes.position!.count;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) tint.toArray(colors, i * 3);
    part.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    parts.push(part);
  };
  const done = () => {
    const merged = mergeGeometries(parts)!;
    for (const part of parts) part.dispose();
    return merged;
  };
  return { add, done };
}

/** A date palm, about five meters tall, with its feet at zero. */
export function palmTree() {
  const { add, done } = sculpt();
  for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(0.14 - i * 0.01, 0.2 - i * 0.012, 1.09, 6, 1, true), i % 2 ? 0x8a6a45 : 0x7a5b3a, [Math.sin(i * 0.7) * 0.05, 0.54 + i * 1.08, 0]);
  for (let ring = 0; ring < 2; ring++) for (let k = 0; k < 9; k++) {
    const turn = (k / 9) * Math.PI * 2 + ring * 0.35;
    const lift = ring ? 0.75 : 0.25;
    // Each leaf is two flat pieces that bend down at the tip.
    const inner = new THREE.PlaneGeometry(0.34, 1.05).rotateX(-Math.PI / 2 + lift).translate(0, Math.sin(lift) * 0.52, Math.cos(lift) * 0.52);
    const drop = lift - 0.95;
    const tip = new THREE.PlaneGeometry(0.26, 1).rotateX(-Math.PI / 2 + drop).translate(0, Math.sin(lift) * 1.05 + Math.sin(drop) * 0.5, Math.cos(lift) * 1.05 + Math.cos(drop) * 0.5);
    for (const leaf of [inner, tip]) add(leaf.rotateY(turn), ring ? 0x6aa548 : 0x4f8a3c, [0, 4.35, 0]);
  }
  for (const [x, z] of [[0.18, 0.1], [-0.16, 0.14], [0.02, -0.2]] as const) add(new THREE.SphereGeometry(0.13, 5, 4), 0xc2701f, [x, 4.1, z]);
  return done();
}

/** A broad shade tree, about four and a half meters tall. */
export function ficusTree() {
  const { add, done } = sculpt();
  add(new THREE.CylinderGeometry(0.15, 0.24, 2, 6, 1, true), 0x6b5138, [0, 1, 0]);
  add(new THREE.CylinderGeometry(0.07, 0.11, 1.2, 4, 1, true), 0x6b5138, [0.32, 2.2, 0.05], [0, 0, -0.6]);
  add(new THREE.CylinderGeometry(0.07, 0.11, 1.2, 4, 1, true), 0x6b5138, [-0.3, 2.2, -0.1], [0.2, 0, 0.6]);
  const blobs: Array<[number, number, number, number, number]> = [
    [0, 3.55, 0, 1.2, 0x55934a], [1, 3.1, 0.3, 0.88, 0x3f7a3b], [-0.75, 3.15, 0.65, 0.88, 0x4a8a44], [-0.2, 3.05, -0.95, 0.88, 0x3a7237],
  ];
  for (const [x, y, z, r, color] of blobs) {
    const blob = new THREE.IcosahedronGeometry(r, 1);
    const spots = blob.attributes.position!;
    for (let i = 0; i < spots.count; i++) {
      const k = 1 + Math.sin(spots.getX(i) * 9 + spots.getY(i) * 7 + spots.getZ(i) * 11) * 0.09;
      spots.setXYZ(i, spots.getX(i) * k, spots.getY(i) * k * 0.82, spots.getZ(i) * k);
    }
    blob.computeVertexNormals();
    add(blob, color, [x, y, z]);
  }
  return done();
}

/** A weeping willow by the water: a short trunk, and long thin branches that fall almost to the ground. */
export function willowTree() {
  const { add, done } = sculpt();
  add(new THREE.CylinderGeometry(0.17, 0.27, 2.3, 6, 1, true), 0x6a5540, [0, 1.15, 0], [0, 0, 0.06]);
  for (const [x, z, turn] of [[0.3, 0, -0.7], [-0.3, 0.1, 0.7], [0, -0.3, 0]] as const) add(new THREE.CylinderGeometry(0.06, 0.1, 1.2, 4, 1, true), 0x6a5540, [x, 2.6, z], [turn ? 0 : -0.7, 0, turn]);
  for (const [x, y, z, r, color] of [[0, 3.5, 0, 1.15, 0x7fa84e], [0.7, 3.2, 0.3, 0.8, 0x6d9a44], [-0.7, 3.25, -0.2, 0.85, 0x76a24a]] as const) {
    const blob = new THREE.IcosahedronGeometry(r, 1).scale(1, 0.68, 1);
    add(blob, color, [x, y, z]);
  }
  for (let ring = 0; ring < 2; ring++) for (let k = 0; k < 13; k++) {
    const turn = (k / 13) * Math.PI * 2 + ring * 0.24;
    const out = ring ? 1.62 : 1.18;
    const fall = ring ? 1.9 + Math.sin(k * 2.3) * 0.4 : 1.5 + Math.cos(k * 1.7) * 0.3;
    const strand = new THREE.PlaneGeometry(0.46, fall).rotateX(0.13).rotateY(turn);
    add(strand, (k + ring) % 3 ? 0x86b155 : 0x6f9c46, [Math.sin(turn) * out, 3.25 - fall / 2, Math.cos(turn) * out]);
  }
  return done();
}

export const TRAIN_CAR = { monorail: 9.4, metro: 10.6 } as const;

/** One car of a train. The front is -z, and it stands on y = 0. */
export function trainCar(kind: "monorail" | "metro", end: -1 | 0 | 1) {
  const { add, done } = sculpt();
  const long = TRAIN_CAR[kind] - 0.4;
  const rounded = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 3, r);
  if (kind === "monorail") {
    add(rounded(2.5, 2.7, long, 0.42), 0xf4f6f8, [0, 1.5, 0]);
    add(rounded(2.54, 0.95, long - 0.9, 0.2), 0x1d2a38, [0, 1.95, 0]);
    add(rounded(2.56, 0.22, long - 0.4, 0.08), 0x1f9a7a, [0, 1.05, 0]);
    // Skirts hug the beam.
    for (const x of [-0.72, 0.72]) add(rounded(0.42, 1.1, long - 0.8, 0.12), 0xd4d9dd, [x, -0.2, 0]);
    add(rounded(1.5, 0.26, long * 0.6, 0.1), 0xc3c9ce, [0, 2.92, 0]);
    if (end) {
      add(rounded(2.2, 1.9, 1.5, 0.6), 0xf4f6f8, [0, 1.25, (end * long) / 2]);
      add(rounded(1.95, 0.9, 0.9, 0.35), 0x141d27, [0, 1.95, end * (long / 2 + 0.36)]);
    }
  } else {
    add(rounded(2.5, 2.55, long, 0.22), 0xe9ebe8, [0, 1.75, 0]);
    add(rounded(2.54, 0.4, long - 0.1, 0.05), 0x1d4fa0, [0, 0.98, 0]);
    add(rounded(2.54, 0.14, long - 0.1, 0.04), 0xc8202b, [0, 2.78, 0]);
    for (let i = 0; i < 6; i++) if (i % 3 !== 1) add(rounded(2.55, 0.78, 1.1, 0.08), 0x20303c, [0, 2.12, -long / 2 + 0.95 + i * ((long - 1.9) / 5)]);
    for (const z of [-long * 0.17, long * 0.27]) for (const x of [-1.26, 1.26]) add(new THREE.BoxGeometry(0.05, 2, 1.2), 0xb9c0c4, [x, 1.7, z]);
    add(rounded(2.1, 0.5, long * 0.85, 0.1), 0x33383c, [0, 0.35, 0]);
    add(new THREE.BoxGeometry(1.1, 0.3, 2), 0x9aa1a6, [0, 3.15, 0]);
    if (end) {
      add(rounded(2.1, 0.95, 0.2, 0.08), 0x141d27, [0, 2.2, (end * long) / 2]);
      for (const x of [-0.8, 0.8]) add(new THREE.SphereGeometry(0.13, 10, 8), 0xfff2c4, [x, 1.3, (end * long) / 2]);
    }
  }
  return done();
}
