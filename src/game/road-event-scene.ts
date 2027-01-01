import * as THREE from "three";
import { GATE } from "./road-events.ts";

type Paint = (color: number, rough?: number, metal?: number) => THREE.Material;

/** The checkpoint across the road, with its middle open. It stands at the origin and faces traffic that drives to -z. */
export function buildCheckpoint(half: number, paint: Paint) {
  const group = new THREE.Group();
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number, color: number, x: number, y: number, z: number) => add(new THREE.BoxGeometry(w, h, d), paint(color, 0.6), x, y, z);
  const wide = half - GATE;
  for (const side of [-1, 1]) {
    const mid = side * (GATE + wide / 2);
    // A striped barrier on two legs, and sandbags behind it.
    const parts = Math.max(3, Math.round(wide / 0.6));
    for (let i = 0; i < parts; i++) for (const y of [0.55, 0.95]) box(wide / parts, 0.24, 0.08, (i + (y > 0.7 ? 1 : 0)) % 2 ? 0xf4f4f0 : 0xd23c2a, side * (GATE + (wide * (i + 0.5)) / parts), y, 0);
    for (const x of [GATE + 0.25, half - 0.25]) box(0.1, 1.1, 0.5, 0x6b7177, side * x, 0.55, 0);
    for (let i = 0; i < 4; i++) box(0.62, 0.24, 0.42, i % 2 ? 0xb59c6c : 0xa88f60, mid + (i - 1.5) * 0.5, 0.14 + (i % 2) * 0.22, -0.9);
    // Cones that lead into the gap.
    for (let i = 0; i < 5; i++) {
      const x = side * (GATE + 0.1 + (wide * (i + 1)) / 5.4);
      const z = 3 + i * 2.3;
      add(new THREE.ConeGeometry(0.19, 0.62, 10), paint(0xff6a1c, 0.5), x, 0.38, z);
      add(new THREE.CylinderGeometry(0.115, 0.145, 0.13, 10), paint(0xffffff, 0.5), x, 0.42, z);
      box(0.46, 0.06, 0.46, 0x2a2c30, x, 0.1, z);
    }
  }
  // The sign, and a lamp that turns blue and red.
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 160;
  const g = canvas.getContext("2d");
  if (g) {
    g.fillStyle = "#123f7a";
    g.fillRect(0, 0, 512, 160);
    g.strokeStyle = "#ffffff";
    g.lineWidth = 8;
    g.strokeRect(8, 8, 496, 144);
    g.fillStyle = "#ffffff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.direction = "rtl";
    g.font = "800 66px Cairo, Noto Naskh Arabic, sans-serif";
    g.fillText("لجنة مرور · هدّي", 256, 84, 470);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.MeshStandardMaterial({ map, roughness: 0.5, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.35 });
  for (const x of [-half - 0.3, half + 0.3]) box(0.14, 4.6, 0.14, 0x8f959b, x, 2.3, 0);
  box(half * 2 + 0.7, 0.14, 0.14, 0x8f959b, 0, 4.55, 0);
  const sign = add(new THREE.PlaneGeometry(4.6, 1.44), face, 0, 5.1, 0.09);
  sign.castShadow = false;
  box(4.7, 1.54, 0.08, 0x4a5056, 0, 5.1, 0.02);
  const lamps = [-1, 1].map((side) => {
    const lamp = new THREE.MeshBasicMaterial({ color: side < 0 ? 0x2a6cff : 0xff2a2a, fog: false });
    add(new THREE.SphereGeometry(0.16, 10, 8), lamp, side * 2.6, 4.8, 0.1).castShadow = false;
    return lamp;
  });
  /** Where the officers stand: beside the gap, facing the road that comes. */
  const officers = [-1, 1].map((side) => ({ x: side * (GATE + 0.7), z: 0.9 }));
  return {
    group,
    officers,
    blink(time: number) {
      const on = Math.floor(time * 4) % 2;
      lamps[0]!.color.setHex(on ? 0x2a6cff : 0x0a1a3a);
      lamps[1]!.color.setHex(on ? 0x3a0a0a : 0xff2a2a);
    },
    dispose() {
      map.dispose();
      face.dispose();
      lamps.forEach((lamp) => lamp.dispose());
    },
  };
}

/** Ribbons, bows and flowers for the cars of a wedding. */
export function dressWedding(car: THREE.Object3D, lead: boolean, paint: Paint) {
  const size = new THREE.Box3().setFromObject(car);
  const [w, h] = [size.max.x - size.min.x, size.max.y - size.min.y];
  const [front, back] = [size.min.z, size.max.z];
  const add = (geometry: THREE.BufferGeometry, color: number, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(geometry, paint(color, 0.7, 0));
    mesh.position.set(x, y, z);
    car.add(mesh);
    return mesh;
  };
  const hood = size.min.y + h * 0.62;
  for (const side of [-1, 1]) {
    const ribbon = add(new THREE.BoxGeometry(0.07, 0.02, (back - front) * 0.24), 0xffffff, side * w * 0.17, hood, front + (back - front) * 0.16);
    ribbon.rotation.y = side * 0.42;
  }
  const petals = [0xff5f9e, 0xffffff, 0xff9ec4, 0xffd24a];
  const bunch = (x: number, y: number, z: number, count: number, r: number) => {
    for (let i = 0; i < count; i++) {
      const a = i * 2.4;
      const out = r * Math.sqrt(i / count);
      add(new THREE.IcosahedronGeometry(0.07, 0), petals[i % 4]!, x + Math.cos(a) * out, y + 0.03 * (i % 3), z + Math.sin(a) * out);
    }
  };
  bunch(0, hood + 0.05, front + (back - front) * 0.12, lead ? 22 : 9, lead ? 0.34 : 0.18);
  bunch(0, size.max.y + 0.04, (front + back) / 2, lead ? 16 : 6, lead ? 0.4 : 0.2);
  for (let i = 0; i < 5; i++) add(new THREE.SphereGeometry(0.11, 8, 6), petals[i % 4]!, (i - 2) * w * 0.17, hood + 0.25 + (i % 2) * 0.1, back + 0.06);
}
