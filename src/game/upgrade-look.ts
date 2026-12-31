import * as THREE from "three";
import type { RideAccountKey } from "./profile.ts";
import { shownParts } from "./vehicle-upgrades.ts";

type Paint = (hex: number, rough?: number, metal?: number) => THREE.MeshStandardMaterial;
type Glow = (hex: number) => THREE.MeshStandardMaterial;
/** The size of the vehicle itself. It looks along -z and stands on y = 0. */
type Size = { min: THREE.Vector3; max: THREE.Vector3 };

/** The bought parts of a ride as one group, placed by the size of the model they sit on. */
export function upgradeParts(ride: RideAccountKey, owned: Record<string, number>, size: Size, paint: Paint, glow: Glow, wheels: Array<{ x: number; y: number; z: number; r: number }>) {
  const group = new THREE.Group();
  const wide = size.max.x - size.min.x;
  const mid = (size.max.x + size.min.x) / 2;
  const tall = size.max.y;
  const back = size.max.z;
  const front = size.min.z;
  const long = back - front;
  const put = (shape: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number, turn?: [number, number, number]) => {
    const mesh = new THREE.Mesh(shape, material);
    mesh.position.set(mid + x, y, z);
    if (turn) mesh.rotation.set(...turn);
    mesh.castShadow = true;
    group.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number, hex: number, x: number, y: number, z: number, rough = 0.5, metal = 0.1) => put(new THREE.BoxGeometry(w, h, d), paint(hex, rough, metal), x, y, z);
  const light = (w: number, h: number, d: number, hex: number, x: number, y: number, z: number) => put(new THREE.BoxGeometry(w, h, d), glow(hex), x, y, z);
  const pipe = (r: number, h: number, hex: number, x: number, y: number, z: number, turn: [number, number, number] = [Math.PI / 2, 0, 0]) =>
    put(new THREE.CylinderGeometry(r, r, h, 10), paint(hex, 0.2, 0.85), x, y, z, turn);
  /** Two wheels leave no room at the sides. */
  const thin = ride === "bicycle" || ride === "scooter";
  const CHROME = 0xd5dade;
  const BLACK = 0x17181b;
  const exhausts = (count: number, r: number, y: number) => {
    for (let i = 0; i < count; i++) {
      const x = (i - (count - 1) / 2) * r * 3.4;
      pipe(r, 0.34, CHROME, x, y, back + 0.05);
      pipe(r * 0.7, 0.02, 0x0b0b0c, x, y, back + 0.222);
    }
  };

  for (const { key, level: bought } of shownParts(ride, owned)) {
    // The last levels are inside the engine, so the outside stops at three.
    const level = Math.min(3, bought);
    if (key === "twin_exhaust") exhausts(1 + level, 0.05, 0.34);
    else if (key === "curtains") {
      // A glass strip in the roof, and a fringe along both open sides.
      box(wide * 0.5, 0.03, long * 0.34, 0x8fd0e6, 0, tall + 0.015, 0.1, 0.1, 0.4);
      for (const side of [-1, 1]) for (let i = 0; i < 9; i++) {
        const drop = 0.13 + (i % 2) * 0.05;
        box(0.025, drop, 0.11, i % 2 ? 0xf2c14e : 0xa3164a, side * wide * 0.44, tall * 0.9 - drop / 2, -0.32 + i * 0.12, 0.8);
      }
      if (level > 1) for (const side of [-1, 1]) for (const z of [-0.3, 0.62]) box(0.04, 0.42, 0.16, 0xa3164a, side * wide * 0.43, tall * 0.72, z, 0.8);
    } else if (key === "speakers") {
      for (let i = 0; i < level * 2; i++) {
        const x = (i % 2 ? 1 : -1) * 0.24;
        const z = 0.12 - Math.floor(i / 2) * 0.32;
        box(0.36, 0.24, 0.26, BLACK, x, tall + 0.13, z);
        for (const [dx, r] of [[-0.08, 0.075], [0.09, 0.055]] as const) {
          put(new THREE.CylinderGeometry(r, r, 0.02, 14), paint(0x8d9298, 0.3, 0.6), x + dx, tall + 0.13, z + 0.135, [Math.PI / 2, 0, 0]);
          put(new THREE.TorusGeometry(r + 0.008, 0.009, 5, 18), glow(i % 2 ? 0x35d6ff : 0xff3f9a), x + dx, tall + 0.13, z + 0.146);
        }
      }
    } else if (key === "neon_rims") {
      for (const wheel of wheels) for (const side of Math.abs(wheel.x) < 0.1 ? [-1, 1] : [Math.sign(wheel.x)]) {
        const x = wheel.x - mid + side * (Math.abs(wheel.x) < 0.1 ? 0.075 : 0.085);
        put(new THREE.TorusGeometry(wheel.r * 0.62, 0.016, 6, 24), glow(level > 1 ? 0xff3f9a : 0x35d6ff), x, wheel.y, wheel.z, [0, Math.PI / 2, 0]);
        pipe(wheel.r * 0.2, 0.03, CHROME, x, wheel.y, wheel.z, [0, 0, Math.PI / 2]);
      }
      if (level > 1) for (const side of [-1, 1]) light(0.03, 0.03, long * 0.42, 0x35d6ff, side * wide * 0.42, 0.24, 0.15);
    } else if (key === "steel_bed") {
      const from = back - long * 0.5;
      for (const side of [-1, 1]) {
        for (let i = 0; i < 1 + level; i++) box(0.05, 0.05, back - from, 0x8b9299, side * (wide / 2 + 0.01), 0.72 + i * 0.13, (from + back) / 2, 0.35, 0.7);
        for (let i = 0; i < 4; i++) box(0.06, 0.2 + level * 0.13, 0.06, 0x5f666d, side * (wide / 2 + 0.015), 0.64 + level * 0.065, from + 0.08 + ((back - from - 0.16) * i) / 3, 0.35, 0.7);
      }
      for (let i = 0; i < 5; i++) box(0.16, 0.1, 0.03, i % 2 ? BLACK : 0xf0c014, -wide * 0.36 + (wide * 0.72 * i) / 4, 0.55, back + 0.02);
    } else if (key === "big_engine") {
      const z = front + long * 0.36;
      box(0.3, 0.26, 0.34, 0x9aa1a7, 0, 0.42, z, 0.3, 0.8);
      for (let i = 0; i < 4; i++) box(0.36, 0.018, 0.36, 0x6d747b, 0, 0.36 + i * 0.05, z, 0.3, 0.8);
      for (let i = 0; i < level; i++) pipe(0.04, long * 0.46, CHROME, 0.24 + i * 0.09, 0.32, z + long * 0.24);
    } else if (key === "sun_canopy") {
      const from = back - long * 0.48;
      const high = tall + (level > 1 ? 0.55 : 0.4);
      for (const side of [-1, 1]) for (const z of [from, back - 0.06]) box(0.045, high - 0.6, 0.045, 0x8a5a34, side * (wide / 2 - 0.05), (high + 0.6) / 2, z);
      const strips = 6;
      for (let i = 0; i < strips; i++) box(wide + 0.1, 0.04, (back - from + 0.1) / strips, i % 2 ? 0xf7f1e6 : 0x2f7d4b, 0, high, from + ((back - from) * (i + 0.5)) / strips, 0.85);
      if (level > 1) for (const side of [-1, 1]) for (let i = 0; i < 7; i++) box(0.03, 0.12, 0.13, i % 2 ? 0xf7f1e6 : 0x2f7d4b, side * (wide / 2 + 0.04), high - 0.07, from + ((back - from) * (i + 0.5)) / 7, 0.85);
    } else if (key === "roof_ac") {
      for (let i = 0; i < level; i++) {
        const z = -long * 0.16 + i * long * 0.3;
        box(wide * 0.56, 0.2, long * 0.2, 0xf1f4f6, 0, tall + 0.1, z, 0.4);
        for (const x of [-0.24, 0.24]) put(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 16), paint(0x30363c, 0.6), x, tall + 0.205, z);
        light(wide * 0.3, 0.03, 0.02, 0x35d6ff, 0, tall + 0.1, z + long * 0.1 + 0.01);
      }
    } else if (key === "vip_seats") {
      const count = 5 + level;
      for (const side of [-1, 1]) for (let i = 0; i < count; i++) box(0.02, 0.34, 0.13, i % 2 ? 0x7a1f4a : 0xc99a3a, side * (wide / 2 + 0.012), tall * 0.72, -long * 0.3 + (long * 0.62 * i) / (count - 1), 0.85);
      box(wide * 0.5, 0.13, 0.02, 0x7a1f4a, 0, tall * 0.88, back + 0.015);
    } else if (key === "bus_turbo") {
      exhausts(1 + level, 0.075, 0.42);
      box(wide * 0.5, 0.05, 0.04, CHROME, 0, 0.62, back + 0.02, 0.2, 0.85);
      for (let i = 0; i < level; i++) pipe(0.05, 0.5, CHROME, wide * 0.42 - i * 0.13, tall + 0.18, back - 0.25, [0, 0, 0]);
    } else if (key === "sport_kit") {
      for (const side of [-1, 1]) {
        box(0.05, 0.16 + level * 0.05, 0.12, BLACK, side * wide * 0.32, tall * 0.6, back - 0.24);
        box(0.05, 0.07, long * 0.46, BLACK, side * wide * 0.49, 0.22, 0);
      }
      box(wide * 0.92, 0.04, 0.26 + level * 0.05, level > 1 ? 0xc9201c : BLACK, 0, tall * 0.6 + 0.09 + level * 0.025, back - 0.22, 0.3, 0.3);
    } else if (key === "vip_cabin") {
      // The sign stands on the roof, and shows both ways.
      box(0.62, 0.2, 0.12, BLACK, 0, tall + 0.1, -0.1);
      for (const side of [-1, 1]) light(0.5, 0.1, 0.012, 0xffc928, 0, tall + 0.1, -0.1 + side * 0.064);
      box(0.05, 0.13, 0.2, BLACK, 0, tall + 0.05, 0.42);
      if (level > 1) for (const side of [-1, 1]) light(0.02, 0.025, long * 0.5, 0xffc928, side * wide * 0.5, tall * 0.46, 0);
    } else if (key === "car_turbo") {
      exhausts(1 + level, 0.055, 0.28);
      const z = front + long * 0.17;
      box(0.46, 0.09, 0.4, BLACK, 0, tall * 0.545, z);
      box(0.4, 0.05, 0.03, 0x5f666d, 0, tall * 0.545, z - 0.21, 0.3, 0.7);
    } else if (key === "race_gears") {
      const wheel = wheels.reduce((far, item) => (item.z > far.z ? item : far), wheels[0]!);
      for (let i = 0; i < 1 + level; i++) put(new THREE.CylinderGeometry(0.11 - i * 0.02, 0.11 - i * 0.02, 0.012, 16), paint(0xe8b23a, 0.25, 0.8), 0.05 + i * 0.018, wheel.y, wheel.z, [0, 0, Math.PI / 2]);
      for (const at of wheels) put(new THREE.TorusGeometry(at.r * 0.8, 0.012, 5, 24), paint(0xe8b23a, 0.25, 0.8), at.x - mid, at.y, at.z, [0, Math.PI / 2, 0]);
    } else if (key === "delivery_box") {
      const side = 0.36 + level * 0.05;
      const z = back - 0.3;
      box(side, side, side, 0xe4521b, 0, 0.98 + side / 2, z);
      box(side + 0.02, 0.05, side + 0.02, BLACK, 0, 0.98 + side, z);
      light(side * 0.6, 0.05, 0.012, 0xffe08a, 0, 0.98 + side * 0.5, z + side / 2 + 0.006);
    } else if (key === "boost_pack") {
      box(0.3, 0.16, 0.34, 0x20262d, 0, 0.36, 0.12);
      for (let i = 0; i < 3; i++) light(0.31, 0.025, 0.05, i < level ? 0x57f08a : 0x2a3a30, 0, 0.36, 0.02 + i * 0.1);
      pipe(0.045, 0.4, CHROME, 0.17, 0.3, back - 0.3);
    } else if (key === "sport_gear") {
      // A polished gear case low on the left, one plate for each level.
      for (let i = 0; i < level; i++) put(new THREE.CylinderGeometry(0.085 - i * 0.012, 0.085 - i * 0.012, 0.03, 12), paint(i % 2 ? 0xc9201c : CHROME, 0.25, 0.8), -(thin ? 0.09 : wide * 0.5) - i * 0.02, 0.36, long * 0.12, [0, 0, Math.PI / 2]);
    } else if (key === "nos_tanks") {
      for (let i = 0; i < level; i++) {
        const x = thin ? -0.14 - i * 0.075 : (i - (level - 1) / 2) * 0.15;
        const y = thin ? 0.5 : 0.52;
        const z = thin ? back - long * 0.34 : back + 0.06;
        put(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 12), paint(0x1a6fd0, 0.3, 0.4), x, y, z);
        put(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 8), paint(CHROME, 0.2, 0.85), x, y + 0.18, z);
        put(new THREE.CylinderGeometry(0.052, 0.052, 0.05, 12), paint(0xf4f6f8, 0.4), x, y, z);
      }
    } else if (key === "bull_bar") {
      const w = thin ? 0.3 : wide * 0.66;
      const low = thin ? 0.5 : 0.3;
      for (let i = 0; i < level; i++) pipe(0.025, w - i * 0.06, CHROME, 0, low + i * 0.12, front - 0.05, [0, 0, Math.PI / 2]);
      for (const side of [-1, 1]) pipe(0.025, 0.12 + level * 0.1, CHROME, side * w * 0.36, low + (level - 1) * 0.06, front - 0.05, [0, 0, 0]);
    } else if (key === "eco_kit") {
      const x = thin ? 0.13 : wide * 0.5;
      put(new THREE.CylinderGeometry(0.06, 0.06, 0.12 + level * 0.06, 12), paint(0x3fa34d, 0.45, 0.2), x, 0.4, back - long * 0.22, [Math.PI / 2, 0, 0]);
      light(0.03, 0.03, 0.05 * level, 0x7dff8a, x + 0.055, 0.44, back - long * 0.22);
    } else if (key === "rider_screen") {
      const y = thin ? tall * 0.72 : tall * 0.62;
      const z = thin ? front + long * 0.2 : front + long * 0.3;
      box(0.13 + level * 0.03, 0.1 + level * 0.02, 0.02, BLACK, 0, y, z);
      light(0.11 + level * 0.03, 0.08 + level * 0.02, 0.01, 0x7fd8ff, 0, y, z + 0.014);
    } else if (key === "scooter_neon") {
      for (const side of [-1, 1]) {
        light(0.02, 0.025, long * 0.4, 0xff3f9a, side * 0.17, 0.3, 0.1);
        if (level > 1) light(0.02, 0.2, 0.025, 0x35d6ff, side * 0.16, 0.62, front + long * 0.24);
      }
    }
  }
  return group;
}
