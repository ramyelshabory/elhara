import * as THREE from "three";

type Paint = (color: number, rough?: number, metal?: number) => THREE.Material;
type V = [number, number, number];
type Wheel = { pivot: THREE.Group; radius: number };

export const COUNTRY_RIDES = ["tractor", "pickup-fruit", "cart", "truck"] as const;
export type CountryRide = (typeof COUNTRY_RIDES)[number];
export const isCountryRide = (id: string): id is CountryRide => (COUNTRY_RIDES as readonly string[]).includes(id);

/** How fast each of them goes, in meters a second, and how much room it takes from its middle. */
export const COUNTRY_PACE: Record<string, { speed: number; long: number; wide: number }> = {
  tractor: { speed: 2.3, long: 3.4, wide: 0.95 },
  "pickup-fruit": { speed: 6.4, long: 2.1, wide: 0.85 },
  cart: { speed: 1.7, long: 1.9, wide: 0.75 },
  truck: { speed: 8.2, long: 4.3, wide: 1.15 },
  "micro-line": { speed: 11.8, long: 2, wide: 0.8 },
};

/** The slow tractor with its trailer of clover, and the pickup under a tower of fruit crates. The front is -z. */
export function buildCountryRide(kind: CountryRide, paint: Paint) {
  const root = new THREE.Group();
  const visual = new THREE.Group();
  root.add(visual);
  const wheels: Wheel[] = [];
  const add = (geometry: THREE.BufferGeometry, color: number, at: V, turn?: V, into: THREE.Object3D = visual, rough = 0.6, metal = 0.05) => {
    const mesh = new THREE.Mesh(geometry, paint(color, rough, metal));
    mesh.position.set(...at);
    if (turn) mesh.rotation.set(...turn);
    mesh.castShadow = mesh.receiveShadow = true;
    into.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number, color: number, at: V, turn?: V) => add(new THREE.BoxGeometry(w, h, d), color, at, turn);
  const wheel = (x: number, z: number, radius: number, wide: number, hub: number, lugs = 0) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, radius, z);
    visual.add(pivot);
    add(new THREE.CylinderGeometry(radius, radius, wide, 18), 0x1b1c1e, [0, 0, 0], [0, 0, Math.PI / 2], pivot, 0.9);
    add(new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, wide + 0.03, 12), hub, [0, 0, 0], [0, 0, Math.PI / 2], pivot, 0.45);
    add(new THREE.CylinderGeometry(radius * 0.16, radius * 0.16, wide + 0.08, 8), 0x8d9298, [0, 0, 0], [0, 0, Math.PI / 2], pivot, 0.4, 0.5);
    for (let i = 0; i < lugs; i++) {
      const a = (i / lugs) * Math.PI * 2;
      add(new THREE.BoxGeometry(wide + 0.02, 0.07, 0.1), 0x111214, [0, Math.cos(a) * radius, Math.sin(a) * radius], [a, 0, 0], pivot, 0.95);
    }
    wheels.push({ pivot, radius });
  };
  /** A farmer in a galabeya, seated. */
  const farmer = (x: number, y: number, z: number, cloth: number) => {
    add(new THREE.CapsuleGeometry(0.2, 0.36, 3, 9), cloth, [x, y + 0.34, z]);
    add(new THREE.BoxGeometry(0.4, 0.2, 0.5), cloth, [x, y + 0.08, z - 0.2]);
    add(new THREE.SphereGeometry(0.14, 12, 9), 0xa9714a, [x, y + 0.82, z]);
    add(new THREE.SphereGeometry(0.155, 12, 7, 0, Math.PI * 2, 0, Math.PI / 2), 0xf5f2ea, [x, y + 0.86, z]);
    for (const side of [-1, 1]) add(new THREE.CapsuleGeometry(0.055, 0.34, 2, 6), cloth, [x + side * 0.2, y + 0.42, z - 0.2], [1.15, 0, 0]);
  };

  if (kind === "tractor") {
    const RED = 0xc0301f;
    // Engine under a narrow bonnet, with a grille and a tall pipe.
    box(0.56, 0.5, 1.25, RED, [0, 1.02, -1.85]);
    box(0.5, 0.08, 1.2, 0xd8432f, [0, 1.3, -1.85]);
    box(0.5, 0.42, 0.05, 0x1f2124, [0, 1.0, -2.5]);
    for (let i = -2; i <= 2; i++) box(0.03, 0.38, 0.03, 0xc9ced2, [i * 0.09, 1.0, -2.53]);
    for (const x of [-0.2, 0.2]) add(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 10), 0xfff3cf, [x, 1.2, -2.54], [Math.PI / 2, 0, 0]);
    add(new THREE.CylinderGeometry(0.04, 0.04, 0.85, 7), 0x3a3d41, [0.17, 1.72, -1.6]);
    add(new THREE.CylinderGeometry(0.055, 0.04, 0.12, 7), 0x2a2c30, [0.17, 2.18, -1.6]);
    box(0.44, 0.34, 1.9, 0x54585d, [0, 0.72, -1.3]);
    // Seat, wheel and mudguards.
    box(0.6, 0.1, 0.5, 0x2a2c30, [0, 1.12, -0.55]);
    box(0.56, 0.4, 0.08, 0x2a2c30, [0, 1.34, -0.3]);
    add(new THREE.TorusGeometry(0.19, 0.022, 6, 18), 0x17181b, [0, 1.56, -1.02], [-1.0, 0, 0]);
    add(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 6), 0x3a3d41, [0, 1.42, -1.1], [0.55, 0, 0]);
    for (const x of [-0.72, 0.72]) {
      box(0.36, 0.07, 1.05, RED, [x, 1.43, -0.55]);
      box(0.36, 0.5, 0.07, RED, [x, 1.2, -0.02], [-0.35, 0, 0]);
    }
    farmer(0, 1.14, -0.5, 0x6f93b5);
    wheel(-0.72, -0.55, 0.66, 0.32, 0xe0b32c, 14);
    wheel(0.72, -0.55, 0.66, 0.32, 0xe0b32c, 14);
    wheel(-0.5, -2.1, 0.34, 0.18, 0xe0b32c);
    wheel(0.5, -2.1, 0.34, 0.18, 0xe0b32c);
    // The trailer, loaded with cut clover.
    box(0.1, 0.1, 0.8, 0x54585d, [0, 0.62, 0.45]);
    box(1.6, 0.12, 2.5, 0x7a4f2c, [0, 0.82, 2.05]);
    for (const x of [-0.8, 0.8]) for (const y of [1.0, 1.22]) box(0.05, 0.16, 2.5, 0x2f6f9f, [x, y, 2.05]);
    for (const z of [0.82, 3.28]) for (const y of [1.0, 1.22]) box(1.6, 0.16, 0.05, 0x2f6f9f, [0, y, z]);
    const greens = [0x4f8f34, 0x5fa23e, 0x3f7d2c, 0x6bb04a];
    for (let i = 0; i < 18; i++) {
      const heap = add(new THREE.IcosahedronGeometry(0.44, 0), greens[i % 4]!, [((i % 3) - 1) * 0.46, 1.32 + (i % 3 === 1 ? 0.24 : 0) + ((i * 5) % 4) * 0.03, 1.1 + Math.floor(i / 3) * 0.38], [i, i * 2, 0]);
      heap.scale.set(1, 0.75, 1);
    }
    wheel(-0.86, 2.3, 0.4, 0.2, 0xb9bec4);
    wheel(0.86, 2.3, 0.4, 0.2, 0xb9bec4);
    // A red triangle, the only thing that shows at night.
    add(new THREE.CircleGeometry(0.2, 3), 0xff4a2a, [0, 0.98, 3.33], [0, 0, Math.PI / 2]);
  } else if (kind === "cart") {
    // A donkey between two shafts, and a flat cart of vegetables behind it.
    const GREY = 0x8d8681;
    add(new THREE.CapsuleGeometry(0.24, 0.72, 4, 10), GREY, [0, 0.86, -1.15], [Math.PI / 2, 0, 0]);
    add(new THREE.CapsuleGeometry(0.12, 0.4, 3, 8), GREY, [0, 1.16, -1.72], [-0.75, 0, 0]);
    add(new THREE.CapsuleGeometry(0.1, 0.24, 3, 8), 0x9c958f, [0, 1.34, -2.02], [-1.9, 0, 0]);
    for (const x of [-0.07, 0.07]) add(new THREE.ConeGeometry(0.045, 0.28, 6), GREY, [x, 1.58, -1.84], [0.2, 0, x * 3]);
    for (const x of [-0.14, 0.14]) for (const z of [-1.55, -0.78]) add(new THREE.CylinderGeometry(0.05, 0.04, 0.72, 6), 0x7d7671, [x, 0.36, z]);
    add(new THREE.CylinderGeometry(0.02, 0.03, 0.5, 5), 0x4a4440, [0, 0.72, -0.5], [-0.3, 0, 0]);
    for (const x of [-0.36, 0.36]) add(new THREE.CylinderGeometry(0.03, 0.03, 2, 6), 0x7a4f2c, [x, 0.72, -0.8], [Math.PI / 2, 0, 0]);
    box(1.3, 0.1, 1.9, 0x8a5a32, [0, 0.78, 0.9]);
    for (const x of [-0.64, 0.64]) box(0.06, 0.2, 1.9, 0x2f6f9f, [x, 0.92, 0.9]);
    farmer(-0.2, 0.82, 0.2, 0x5f7f5a);
    const green = [0x5fa23e, 0xd23c2a, 0xf08a1c, 0x3f7d2c];
    for (let i = 0; i < 6; i++) {
      const at: V = [((i % 2) - 0.5) * 0.6, 0.98, 0.72 + Math.floor(i / 2) * 0.44];
      box(0.54, 0.26, 0.4, 0xb98350, at);
      box(0.48, 0.1, 0.34, green[i % 4]!, [at[0], 1.14, at[2]]);
    }
    for (const x of [-0.74, 0.74]) wheel(x, 0.9, 0.44, 0.12, 0xc8402f);
  } else if (kind === "truck") {
    const BLUE = 0x2a5f9e;
    box(2, 0.24, 7.9, 0x2a2c30, [0, 0.72, 0.1]);
    box(2.05, 1.5, 1.7, BLUE, [0, 1.6, -3.2]);
    box(1.95, 0.7, 1.5, BLUE, [0, 2.65, -3.05]);
    box(1.8, 0.72, 0.06, 0x22303a, [0, 2.05, -4.06]);
    for (const x of [-1.03, 1.03]) box(0.04, 0.6, 0.8, 0x22303a, [x, 2.05, -3.35]);
    box(1.5, 0.44, 0.06, 0x1f2124, [0, 1.3, -4.07]);
    for (const x of [-0.8, 0.8]) box(0.34, 0.24, 0.07, 0xfff3cf, [x, 1.05, -4.07]);
    box(2.1, 0.3, 0.2, 0xc9ced2, [0, 0.72, -4.1]);
    for (let i = -3; i <= 3; i++) box(0.14, 0.1, 0.05, i % 2 ? 0xf0c014 : 0xff7a2a, [i * 0.28, 3.06, -3.8]);
    // The long box, with ribs and a painted line.
    box(2.2, 2.3, 5.9, 0xe9e4d8, [0, 2.05, 1.2]);
    for (let i = 0; i < 9; i++) for (const x of [-1.12, 1.12]) box(0.05, 2.2, 0.1, 0xcfc8b8, [x, 2.05, -1.5 + i * 0.67]);
    for (const x of [-1.13, 1.13]) box(0.04, 0.3, 5.9, 0xc8402f, [x, 1.3, 1.2]);
    for (const x of [-0.55, 0.55]) box(1.02, 2.1, 0.05, 0xd8d2c4, [x, 2.05, 4.17]);
    for (const x of [-0.85, 0.85]) box(0.26, 0.16, 0.06, 0xb3201c, [x, 0.74, 4.1]);
    for (const x of [-0.92, 0.92]) for (const z of [-3.1, 1.9, 3.1]) wheel(x, z, 0.48, 0.3, 0xb9bec4);
  } else {
    const WHITE = 0xf1f1ec;
    box(1.5, 0.16, 3.9, 0x2a2c30, [0, 0.5, 0]);
    // Cab.
    box(1.5, 0.52, 0.95, WHITE, [0, 0.82, -1.5]);
    box(1.44, 0.08, 0.92, WHITE, [0, 1.1, -1.48], [-0.08, 0, 0]);
    box(1.5, 0.56, 1.05, WHITE, [0, 0.84, -0.55]);
    box(1.34, 0.52, 0.9, 0x22303a, [0, 1.37, -0.5]);
    box(1.4, 0.1, 0.95, WHITE, [0, 1.67, -0.46]);
    for (const x of [-0.68, 0.68]) for (const z of [-0.93, -0.04]) box(0.08, 0.56, 0.09, WHITE, [x, 1.38, z], [z < -0.5 ? 0.25 : 0, 0, 0]);
    box(1.2, 0.18, 0.04, 0x1f2124, [0, 0.82, -1.99]);
    for (const x of [-0.58, 0.58]) box(0.26, 0.18, 0.05, 0xfff3cf, [x, 0.84, -1.99]);
    box(1.56, 0.14, 0.14, 0x9aa0a6, [0, 0.56, -2.02]);
    box(1.52, 0.07, 3.6, 0xc8402f, [0, 0.68, -0.1]);
    // Bed with low rails, and the crates of fruit tied on it.
    for (const x of [-0.74, 0.74]) box(0.06, 0.36, 1.95, WHITE, [x, 0.84, 1]);
    box(1.5, 0.36, 0.06, WHITE, [0, 0.84, 1.96]);
    for (const x of [-0.6, 0.6]) box(0.18, 0.12, 0.05, 0xb3201c, [x, 0.72, 2]);
    const fruit = [0xf08a1c, 0xd23c2a, 0xf2d04a, 0x6aa53a, 0xe0b32c];
    for (let layer = 0; layer < 4; layer++) for (let row = 0; row < 3; row++) for (let col = 0; col < 2; col++) {
      if (layer === 3 && row === 2) continue;
      const at: V = [(col - 0.5) * 0.68, 0.82 + layer * 0.34, 0.4 + row * 0.6];
      box(0.64, 0.05, 0.56, 0xb98350, [at[0], at[1] - 0.12, at[2]]);
      for (const x of [-0.3, 0.3]) for (const y of [-0.05, 0.09]) box(0.03, 0.08, 0.56, 0xc9955c, [at[0] + x, at[1] + y, at[2]]);
      for (const z of [-0.27, 0.27]) for (const y of [-0.05, 0.09]) box(0.62, 0.08, 0.03, 0xc9955c, [at[0], at[1] + y, at[2] + z]);
      box(0.57, 0.24, 0.5, fruit[(layer + row * 2 + col) % fruit.length]!, [at[0], at[1] + 0.06, at[2]]);
    }
    for (const z of [0.55, 1.4]) box(1.42, 0.03, 0.04, 0x2f68b4, [0, 2.06, z]);
    for (const x of [-0.72, 0.72]) for (const z of [-1.42, 1.15]) wheel(x, z, 0.33, 0.2, 0xc9ced2);
  }
  return { root, visual, wheels };
}
