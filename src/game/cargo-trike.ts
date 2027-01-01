import * as THREE from "three";

type Paint = (color: number, rough?: number, metal?: number) => THREE.Material;
type V = [number, number, number];

/** Top of the load bed. Goods rest on it. */
export const BED_TOP = 0.6;
export const BED_MIDDLE = 0.74;

const BLACK = 0x17181b;
const CHROME = 0xd3d7dc;
const SPRING = 0xd8231f;
const AMBER = 0xff9a1f;

/**
 * A work trike: a motorbike in front and a steel load bed behind.
 * The front is -z. `gloss` is the body paint, and `bed` the paint of the box and the frame behind the driver. Wheels are returned apart so they can spin.
 */
export function buildCargoTrike(gloss: THREE.Material, stripe: number, paint: Paint, bed = gloss) {
  const body = new THREE.Group();
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, at: V, turn?: V) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...at);
    if (turn) mesh.rotation.set(...turn);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    body.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number, material: THREE.Material, at: V, turn?: V) => add(new THREE.BoxGeometry(w, h, d), material, at, turn);
  const pipe = (points: V[], radius: number, material: THREE.Material, smooth = 0.25) => {
    const path = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, "catmullrom", smooth);
    return add(new THREE.TubeGeometry(path, points.length * 4, radius, 6), material, [0, 0, 0]);
  };
  const black = paint(BLACK, 0.55, 0.25);
  const rubber = paint(0x1b1b1d, 0.92);
  const leather = paint(0x222326, 0.62);
  const chrome = paint(CHROME, 0.2, 0.85);
  const steel = paint(0x8d9298, 0.38, 0.7);
  const red = paint(SPRING, 0.4, 0.15);
  const amber = paint(AMBER, 0.35);
  const lens = paint(0xf3f7fa, 0.12, 0.2);
  const accent = paint(stripe, 0.4);

  // Load bed: floor, pressed side panels, and an open rail along the top.
  const [front, back, half] = [0.13, 1.35, 0.54];
  const long = back - front;
  const mid = (front + back) / 2;
  box(half * 2, 0.06, long, bed, [0, BED_TOP - 0.03, mid]);
  for (const x of [-half, half]) {
    const out = Math.sign(x);
    box(0.04, 0.3, long, bed, [x, BED_TOP + 0.15, mid]);
    for (const y of [0.03, 0.28]) box(0.06, 0.035, long, bed, [x + out * 0.012, BED_TOP + y, mid]);
    for (let i = 0; i < 4; i++) box(0.055, 0.24, 0.035, bed, [x + out * 0.012, BED_TOP + 0.155, front + 0.1 + (i * (long - 0.2)) / 3], [i % 2 ? 0.5 : -0.5, 0, 0]);
    box(0.045, 0.04, long, bed, [x, BED_TOP + 0.46, mid]);
    for (let i = 0; i < 4; i++) box(0.045, 0.17, 0.045, bed, [x, BED_TOP + 0.38, front + 0.04 + (i * (long - 0.08)) / 3]);
    // Mudguard over the rear wheel.
    box(0.2, 0.035, 0.46, bed, [out * 0.5, 0.565, 0.86]);
    box(0.2, 0.2, 0.03, bed, [out * 0.5, 0.49, 0.61], [0.35, 0, 0]);
    box(0.18, 0.17, 0.02, rubber, [out * 0.5, 0.42, 1.12]);
  }
  for (const z of [front, back]) {
    box(half * 2, 0.3, 0.04, bed, [0, BED_TOP + 0.15, z]);
    box(half * 2 + 0.05, 0.035, 0.06, bed, [0, BED_TOP + 0.285, z]);
  }
  for (const x of [-0.27, 0.27]) box(0.4, 0.03, 0.055, bed, [x, BED_TOP + 0.1, back + 0.01]);

  // The tall round-cornered frame behind the driver, with a padded back rest.
  const top = BED_TOP + 0.86;
  pipe([[-half, BED_TOP, front], [-half, top - 0.16, front], [-half + 0.05, top - 0.04, front], [-half + 0.17, top, front], [half - 0.17, top, front], [half - 0.05, top - 0.04, front], [half, top - 0.16, front], [half, BED_TOP, front]], 0.032, bed, 0.1);
  box(half * 2, 0.035, 0.035, bed, [0, BED_TOP + 0.53, front]);
  for (const x of [-0.19, 0.19]) box(0.035, 0.56, 0.035, bed, [x, BED_TOP + 0.56, front]);
  box(0.36, 0.44, 0.07, leather, [0, BED_TOP + 0.52, front - 0.04]);

  // Black chassis under everything, and the rear axle.
  for (const x of [-0.2, 0.2]) box(0.06, 0.07, 1.5, black, [x, 0.46, 0.52]);
  for (const z of [0.2, 0.5, 1.2]) box(0.62, 0.05, 0.05, black, [0, 0.49, z]);
  add(new THREE.CylinderGeometry(0.035, 0.035, 0.86, 7), black, [0, 0.29, 0.86], [0, 0, Math.PI / 2]);
  add(new THREE.SphereGeometry(0.1, 8, 6), black, [0, 0.29, 0.86]);

  // Seat, side covers and the rounded tank with its stripe.
  const seat = add(new THREE.CapsuleGeometry(0.15, 0.2, 3, 10), leather, [0, 0.665, -0.12], [Math.PI / 2, 0, 0]);
  seat.scale.set(1, 1, 0.5);
  box(0.24, 0.17, 0.34, gloss, [0, 0.54, -0.1]);
  const tank = add(new THREE.SphereGeometry(0.2, 14, 10), gloss, [0, 0.72, -0.44], [0.16, 0, 0]);
  tank.scale.set(0.82, 0.72, 1.18);
  for (const x of [-1, 1]) box(0.012, 0.035, 0.24, accent, [x * 0.158, 0.75, -0.42], [0.3, x * 0.12, 0]);
  add(new THREE.CylinderGeometry(0.04, 0.04, 0.025, 8), chrome, [0, 0.868, -0.45]);

  // Engine with cooling fins, an exhaust, crash bars and foot pegs.
  box(0.24, 0.2, 0.3, steel, [0, 0.33, -0.38]);
  for (let i = 0; i < 4; i++) box(0.22, 0.018, 0.2, chrome, [0, 0.45 + i * 0.032, -0.42]);
  add(new THREE.CylinderGeometry(0.1, 0.1, 0.28, 10), chrome, [0, 0.31, -0.29], [0, 0, Math.PI / 2]);
  pipe([[0.1, 0.42, -0.5], [0.17, 0.27, -0.48], [0.18, 0.2, -0.2], [0.18, 0.22, 0.42]], 0.026, chrome);
  for (const x of [-1, 1]) {
    pipe([[x * 0.09, 0.62, -0.58], [x * 0.27, 0.58, -0.56], [x * 0.3, 0.42, -0.54], [x * 0.24, 0.24, -0.5], [x * 0.1, 0.19, -0.44]], 0.022, black);
    box(0.13, 0.03, 0.12, rubber, [x * 0.24, 0.26, -0.18]);
  }
  pipe([[0, 0.66, -0.66], [0, 0.42, -0.62], [0, 0.2, -0.52], [0, 0.18, -0.16], [0, 0.44, 0.1]], 0.03, black);

  // Fork: chrome tubes with red springs, leaning back to the handlebar.
  const [axleY, axleZ] = [0.29, -0.98];
  for (const x of [-0.12, 0.12]) {
    pipe([[x, axleY, axleZ], [x, 0.62, -0.83], [x, 0.95, -0.69]], 0.024, chrome, 0);
    for (let i = 0; i < 6; i++) add(new THREE.TorusGeometry(0.043, 0.012, 5, 9), red, [x, 0.55 + i * 0.031, -0.862 + i * 0.0136], [Math.PI / 2 - 0.42, 0, 0]);
  }
  add(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 6), chrome, [0, axleY, axleZ], [0, 0, Math.PI / 2]);
  box(0.32, 0.04, 0.09, black, [0, 0.78, -0.77], [0.4, 0, 0]);
  pipe([[-0.38, 0.99, -0.52], [-0.2, 1.01, -0.62], [-0.08, 0.93, -0.7], [0.08, 0.93, -0.7], [0.2, 1.01, -0.62], [0.38, 0.99, -0.52]], 0.017, chrome);
  for (const x of [-1, 1]) {
    add(new THREE.CylinderGeometry(0.026, 0.026, 0.14, 7), rubber, [x * 0.35, 0.993, -0.538], [Math.PI / 2, 0, -x * 0.95]);
    pipe([[x * 0.24, 1.0, -0.6], [x * 0.29, 1.12, -0.6]], 0.008, black);
    add(new THREE.CylinderGeometry(0.06, 0.06, 0.015, 9), black, [x * 0.3, 1.16, -0.6], [Math.PI / 2, 0, 0]);
    add(new THREE.SphereGeometry(0.04, 7, 6), amber, [x * 0.19, 0.76, -0.84]);
  }
  // Headlight under a black cowl.
  box(0.22, 0.15, 0.13, black, [0, 0.93, -0.83], [-0.25, 0, 0]);
  add(new THREE.CylinderGeometry(0.105, 0.085, 0.09, 12), chrome, [0, 0.79, -0.89], [-Math.PI / 2, 0, 0]);
  add(new THREE.CylinderGeometry(0.092, 0.092, 0.02, 12), lens, [0, 0.79, -0.94], [Math.PI / 2, 0, 0]);
  // Chrome front mudguard following the wheel.
  const guard = add(new THREE.TorusGeometry(0.35, 0.045, 5, 14, Math.PI * 0.72), chrome, [0, axleY, axleZ], [0, Math.PI / 2, Math.PI * 0.12]);
  guard.scale.set(1, 1, 1.9);

  const wheels = [
    { x: 0, y: axleY, z: axleZ, radius: 0.29, width: 0.13 },
    { x: -0.5, y: 0.29, z: 0.86, radius: 0.29, width: 0.15 },
    { x: 0.5, y: 0.29, z: 0.86, radius: 0.29, width: 0.15 },
  ].map((spec) => {
    const pivot = new THREE.Group();
    pivot.position.set(spec.x, spec.y, spec.z);
    const part = (geometry: THREE.BufferGeometry, material: THREE.Material, at: V = [0, 0, 0]) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(...at);
      mesh.castShadow = true;
      pivot.add(mesh);
      return mesh;
    };
    const round = (radius: number, width: number, sides: number) => new THREE.CylinderGeometry(radius, radius, width, sides).rotateZ(Math.PI / 2);
    part(round(spec.radius, spec.width, 20), rubber);
    for (let i = 0; i < 14; i++) {
      const turn = (i / 14) * Math.PI * 2;
      const tread = part(new THREE.BoxGeometry(spec.width * 0.96, 0.02, 0.05), rubber, [0, Math.cos(turn) * spec.radius, Math.sin(turn) * spec.radius]);
      tread.rotation.x = turn;
    }
    part(round(spec.radius * 0.6, spec.width + 0.012, 16), chrome);
    part(round(spec.radius * 0.42, spec.width + 0.02, 14), steel);
    part(round(spec.radius * 0.15, spec.width + 0.045, 8), black);
    for (let i = 0; i < 5; i++) {
      const turn = (i / 5) * Math.PI * 2;
      part(round(0.013, spec.width + 0.034, 5), black, [0, Math.cos(turn) * spec.radius * 0.29, Math.sin(turn) * spec.radius * 0.29]);
    }
    return { pivot, radius: spec.radius };
  });

  return { body, wheels };
}
