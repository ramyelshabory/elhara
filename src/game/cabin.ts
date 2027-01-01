import * as THREE from "three";

type Paint = (color: number, rough?: number, metal?: number) => THREE.Material;
export type CabinKind = "tuk" | "cargo" | "bus" | "micro" | "car" | "suv" | "scooter" | "bicycle";

/** Where the driver's eyes are, from the middle of the vehicle at road level. Front is -z. */
export const EYES: Record<CabinKind, [number, number, number]> = {
  tuk: [0, 1.32, -0.12],
  cargo: [0, 1.42, 0.05],
  bus: [-0.42, 1.72, -1.5],
  micro: [-0.38, 1.56, -1.2],
  car: [-0.3, 1.14, 0.05],
  suv: [-0.31, 1.34, 0.02],
  scooter: [0, 1.44, 0.15],
  bicycle: [0, 1.5, 0.15],
};

/** Half width of the windscreen, how far it is, and how high above the eyes it ends. Nothing for the open ones. */
const GLASS: Partial<Record<CabinKind, { wide: number; far: number; up: number; dash: number }>> = {
  tuk: { wide: 0.86, far: 0.92, up: 0.5, dash: 0.46 },
  bus: { wide: 1.3, far: 1.05, up: 0.64, dash: 0.52 },
  micro: { wide: 1.12, far: 0.95, up: 0.54, dash: 0.46 },
  car: { wide: 0.98, far: 0.9, up: 0.44, dash: 0.4 },
  suv: { wide: 1.04, far: 0.96, up: 0.48, dash: 0.42 },
};

/** What a driver sees of their own vehicle. Kept low and thin, so the whole road stays in the picture. */
export function buildCabin(kind: CabinKind, coat: number, sleeve: number, paint: Paint, glow: (color: number) => THREE.Material) {
  const group = new THREE.Group();
  const [ex, ey, ez] = EYES[kind];
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number, into: THREE.Object3D = group) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    into.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number, color: number, x: number, y: number, z: number, into?: THREE.Object3D, rough = 0.7) => add(new THREE.BoxGeometry(w, h, d), paint(color, rough), x, y, z, into);
  const skin = paint(0xc98a5e, 0.7);
  const cloth = paint(sleeve, 0.85);
  const dark = 0x1c1e22;

  const round = kind === "bus" || kind === "micro" || kind === "car" || kind === "suv";
  const wheel = new THREE.Group();
  const hand = (x: number, y: number, z: number, into: THREE.Object3D) => {
    const fist = add(new THREE.SphereGeometry(0.05, 10, 8), skin, x, y, z, into);
    fist.scale.set(1, 0.9, 1.15);
    // Sleeves drop away under the picture, so they never stand between the eye and the road.
    const arm = add(new THREE.CapsuleGeometry(0.036, 0.2, 3, 8), cloth, x * 1.14, y - 0.13, z + (round ? 0 : 0.07), into);
    arm.rotation.set(round ? 0 : 0.5, 0, x > 0 ? 0.2 : -0.2);
  };
  if (round) {
    const big = kind === "bus" ? 0.23 : 0.18;
    wheel.position.set(ex, ey - (kind === "bus" ? 0.5 : 0.4), ez - 0.52);
    wheel.rotation.x = kind === "car" || kind === "suv" ? -0.35 : -0.75;
    const rim = new THREE.Group();
    add(new THREE.TorusGeometry(big, 0.018, 8, 26), paint(dark, 0.6), 0, 0, 0, rim);
    box(big * 1.9, 0.035, 0.02, dark, 0, 0, 0, rim);
    box(0.035, big, 0.02, dark, 0, -big / 2, 0, rim);
    add(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 14).rotateX(Math.PI / 2), paint(coat, 0.5), 0, 0, 0.01, rim);
    hand(-big, 0.05, 0.02, rim);
    hand(big, 0.05, 0.02, rim);
    wheel.add(rim);
    wheel.userData.rim = rim;
  } else {
    const reach = kind === "bicycle" ? 0.66 : 0.62;
    const wide = kind === "tuk" ? 0.3 : 0.36;
    wheel.position.set(ex, ey - (kind === "tuk" ? 0.36 : 0.42), ez - reach);
    const bar = new THREE.CylinderGeometry(0.016, 0.016, wide * 2, 8);
    bar.rotateZ(Math.PI / 2);
    add(bar, paint(0xc9ced4, 0.3, 0.7), 0, 0, 0, wheel);
    for (const side of [-1, 1]) {
      const grip = new THREE.CylinderGeometry(0.024, 0.024, 0.13, 10);
      grip.rotateZ(Math.PI / 2);
      add(grip, paint(dark, 0.8), side * wide, 0, 0, wheel);
      hand(side * wide, 0.012, 0.01, wheel);
      if (kind !== "bicycle") {
        const stalk = add(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 6), paint(dark, 0.5), side * (wide - 0.02), 0.1, -0.03, wheel);
        stalk.rotation.z = -side * 0.35;
        const face = add(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16).rotateX(Math.PI / 2), paint(dark, 0.4), side * (wide + 0.03), 0.21, -0.03, wheel);
        face.scale.set(1.25, 0.8, 1);
        add(new THREE.CircleGeometry(0.05, 16), paint(0x9fc3d6, 0.15, 0.5), side * (wide + 0.03), 0.21, -0.018, wheel).scale.set(1.25, 0.8, 1);
      }
    }
    if (kind === "scooter" || kind === "cargo") {
      box(0.3, 0.17, 0.12, coat, 0, -0.05, -0.1, wheel, 0.4);
      add(new THREE.CircleGeometry(0.045, 18), glow(0x9fe8ff), 0, 0.02, -0.035, wheel).rotation.x = -0.6;
    } else if (kind === "bicycle") {
      add(new THREE.SphereGeometry(0.03, 10, 6), paint(0xd9b23a, 0.3, 0.8), 0.13, 0.03, 0, wheel);
      // The delivery box rides on the front rack.
      box(0.4, 0.22, 0.32, coat, 0, -0.2, -0.36, wheel);
      box(0.41, 0.035, 0.33, 0xf7f5ee, 0, -0.08, -0.36, wheel);
    }
  }
  group.add(wheel);

  const glass = GLASS[kind];
  if (glass) {
    const { wide, far, up, dash } = glass;
    const z = ez - far;
    const top = ey - dash;
    box(wide * 2, 0.16, 0.34, dark, 0, top - 0.08, z + 0.12);
    box(wide * 2, 0.05, 0.36, coat, 0, top - 0.17, z + 0.12, undefined, 0.45);
    // Two round gauges behind the wheel, lit a little at night.
    for (const side of [-1, 1]) {
      const dial = add(new THREE.CircleGeometry(0.045, 20), glow(side > 0 ? 0xffc46a : 0x9fe8ff), ex + side * 0.065, top + 0.012, z + 0.2);
      dial.rotation.x = -0.9;
    }
    // Pillars lean back with the glass, and the roof edge closes the frame.
    for (const side of [-1, 1]) {
      const pillar = box(0.04, up + dash + 0.12, 0.05, coat, side * wide, ey + (up - dash) / 2, z + 0.08, undefined, 0.45);
      pillar.rotation.x = kind === "tuk" ? 0.12 : 0.32;
    }
    box(wide * 2 + 0.06, 0.09, 0.2, kind === "tuk" ? dark : coat, 0, ey + up, z + (kind === "tuk" ? 0.12 : 0.24), undefined, 0.6);
    if (kind === "tuk") {
      const fringe = [0xe0503c, 0xf2c14e, 0x2f9a6a, 0xe4378b, 0x2f7fd0];
      for (let i = 0; i < 13; i++) {
        const tassel = add(new THREE.ConeGeometry(0.035, 0.08, 4), paint(fringe[i % 5]!, 0.8), -wide + 0.05 + (i * (wide * 2 - 0.1)) / 12, ey + up - 0.075, z + 0.14);
        tassel.rotation.x = Math.PI;
      }
    } else {
      box(0.24, 0.065, 0.02, dark, 0, ey + up - 0.09, z + 0.3);
      const mirror = add(new THREE.PlaneGeometry(0.22, 0.05), paint(0xa9cadb, 0.1, 0.6), 0, ey + up - 0.09, z + 0.312);
      mirror.rotation.x = 0.12;
    }
    // Something always hangs from the roof.
    const charm = new THREE.Group();
    charm.position.set(kind === "tuk" ? 0.2 : 0.02, ey + up - 0.1, z + 0.26);
    add(new THREE.CylinderGeometry(0.003, 0.003, 0.12, 4), paint(0xf2c14e), 0, -0.06, 0, charm);
    add(new THREE.SphereGeometry(0.026, 12, 8), paint(0x1f63c8, 0.2), 0, -0.14, 0, charm);
    add(new THREE.SphereGeometry(0.014, 10, 6), paint(0xffffff, 0.3), 0, -0.14, 0.018, charm);
    add(new THREE.SphereGeometry(0.007, 8, 6), paint(0x101010, 0.3), 0, -0.14, 0.031, charm);
    group.add(charm);
    group.userData.charm = charm;
  }

  return {
    group,
    /** `steer` is -1 to 1, left is positive. */
    move(steer: number, speed: number, time: number, dt: number) {
      const ease = 1 - Math.exp(-9 * dt);
      const rim = wheel.userData.rim as THREE.Object3D | undefined;
      if (rim) rim.rotation.z += (steer * 1.5 - rim.rotation.z) * ease;
      else wheel.rotation.y += (steer * 0.42 - wheel.rotation.y) * ease;
      const charm = group.userData.charm as THREE.Object3D | undefined;
      if (charm) charm.rotation.z += (steer * Math.min(1, speed / 8) * 0.6 + Math.sin(time * 3.1) * 0.05 * Math.min(1, speed / 4) - charm.rotation.z) * (1 - Math.exp(-4 * dt));
    },
  };
}
