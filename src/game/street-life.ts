import * as THREE from "three";

export type FoodKind = "foul" | "liver" | "koshary" | "fish" | "iftar" | "cafe";
export const isFood = (kind: string): kind is FoodKind => kind === "foul" || kind === "liver" || kind === "koshary" || kind === "fish" || kind === "iftar" || kind === "cafe";
/** How high the steam starts over each cart. */
export const STEAM_FROM: Record<FoodKind, number> = { foul: 1.62, liver: 1.25, koshary: 1.72, fish: 1.3, iftar: 0.95, cafe: 1.25 };
type Paint = (color: number, rough?: number, metal?: number) => THREE.Material;

const COPPER = 0xc8763a;
const STEEL = 0xb9bec4;

/** A street food cart. `bulbMat` glows at night and is shared by every cart. */
export function buildFoodCart(kind: FoodKind, paint: Paint, bulbMat: THREE.Material, sign?: THREE.Material) {
  if (kind === "koshary") return kosharyCart(paint, bulbMat, sign);
  if (kind === "fish") return fishHouse(paint, bulbMat, sign);
  if (kind === "cafe") return cafeHut(paint, bulbMat);
  const group = new THREE.Group();
  const foul = kind === "foul";
  const body = foul ? 0x2f6b3a : 0x9c2f2a;
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number, turn?: [number, number, number]) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    if (turn) mesh.rotation.set(...turn);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number, color: number, x: number, y: number, z: number, rough = 0.6, metal = 0.05) =>
    add(new THREE.BoxGeometry(w, h, d), paint(color, rough, metal), x, y, z);

  // Painted wooden body with trim boards and a steel counter.
  box(1.0, 0.62, 1.8, body, 0, 0.62, 0, 0.45, 0.08);
  for (const y of [0.36, 0.88]) box(1.04, 0.06, 1.84, 0xf2c14e, 0, y, 0, 0.5);
  for (const z of [-0.6, 0, 0.6]) for (const x of [-0.51, 0.51]) box(0.02, 0.34, 0.42, 0xf4ead2, x, 0.62, z, 0.7);
  box(1.14, 0.05, 1.94, STEEL, 0, 0.955, 0, 0.28, 0.75);
  // Wheels with hubs, and push handles.
  for (const x of [-0.56, 0.56]) {
    add(new THREE.TorusGeometry(0.27, 0.045, 5, 14), paint(0x1c1c1e, 0.8), x, 0.3, 0.35, [0, Math.PI / 2, 0]);
    add(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 6), paint(STEEL, 0.35, 0.7), x, 0.3, 0.35, [0, 0, Math.PI / 2]);
    for (let spoke = 0; spoke < 3; spoke++) box(0.025, 0.5, 0.03, 0x7a4a2c, x, 0.3, 0.35).rotation.x = (spoke * Math.PI) / 3;
  }
  for (const x of [-0.42, 0.42]) {
    box(0.06, 0.3, 0.06, 0x5b3a22, x, 0.16, -0.72);
    add(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 5), paint(0x5b3a22, 0.7), x, 0.86, -1.14, [Math.PI / 2, 0, 0]);
  }

  if (foul) {
    // The copper qidra: a round belly, a narrow neck and a ladle.
    const line = [[0.02, 0], [0.2, 0.02], [0.31, 0.14], [0.33, 0.26], [0.25, 0.42], [0.13, 0.52], [0.12, 0.6], [0.16, 0.64]] as const;
    add(new THREE.LatheGeometry(line.map(([x, y]) => new THREE.Vector2(x, y)), 14), paint(COPPER, 0.2, 0.8), 0, 0.98, 0.42);
    add(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 4), paint(STEEL, 0.25, 0.8), 0.08, 1.72, 0.42, [0.25, 0, -0.35]);
    for (let bowl = 0; bowl < 3; bowl++) add(new THREE.CylinderGeometry(0.1, 0.06, 0.07, 8), paint(0xf4efe2, 0.4), -0.32 + bowl * 0.02, 1.02 + bowl * 0.05, -0.12);
  } else {
    // A wide pan over a burner, with liver and peppers in it.
    add(new THREE.CylinderGeometry(0.2, 0.22, 0.1, 8), paint(0x26282b, 0.6, 0.4), 0, 1.02, 0.42);
    add(new THREE.CylinderGeometry(0.42, 0.3, 0.12, 16), paint(0x34373b, 0.3, 0.75), 0, 1.13, 0.42);
    add(new THREE.CylinderGeometry(0.37, 0.37, 0.02, 14), paint(0x5a2a1c, 0.5), 0, 1.185, 0.42);
    for (let piece = 0; piece < 9; piece++) {
      const turn = piece * 2.4;
      const far = 0.08 + (piece % 4) * 0.07;
      box(0.09, 0.05, 0.06, piece % 3 === 0 ? 0x4f9a3a : piece % 3 === 1 ? 0x8a3f26 : 0xc8402f, Math.cos(turn) * far, 1.215, 0.42 + Math.sin(turn) * far).rotation.y = turn;
    }
  }
  // Bread, and a glass case with a shelf.
  for (let loaf = 0; loaf < 6; loaf++) {
    add(new THREE.CylinderGeometry(0.12, 0.13, 0.035, 9), paint(loaf % 2 ? 0xd9a35a : 0xe6b872, 0.85), 0.3, 1.0 + loaf * 0.036, -0.1 + (loaf % 2) * 0.02);
  }
  box(0.92, 0.03, 0.46, 0x8a5a34, 0, 1.0, -0.62);
  box(0.92, 0.03, 0.46, 0x8a5a34, 0, 1.32, -0.62);
  for (const x of [-0.45, 0.45]) for (const z of [-0.84, -0.4]) box(0.03, 0.36, 0.03, STEEL, x, 1.16, z, 0.3, 0.7);
  const jars = [0xc8402f, 0x4f9a3a, 0xf0b429, 0xf4efe2];
  jars.forEach((color, i) => add(new THREE.CylinderGeometry(0.07, 0.07, 0.18, 7), paint(color, 0.35), -0.33 + i * 0.22, 1.1, -0.62));

  // Striped canopy on four posts, with a scalloped edge.
  for (const x of [-0.5, 0.5]) for (const z of [-0.88, 0.88]) add(new THREE.CylinderGeometry(0.022, 0.022, 1.1, 5), paint(0xe9e2d2, 0.5), x, 1.5, z);
  const stripes = 8;
  for (let i = 0; i < stripes; i++) {
    const z = -1.02 + ((i + 0.5) * 2.04) / stripes;
    const color = i % 2 ? 0xf7f1e6 : foul ? 0x2f7d4b : 0xc8402f;
    for (const x of [-1, 1]) {
      box(0.68, 0.035, 2.04 / stripes, color, x * 0.31, 2.13, z, 0.8).rotation.z = -x * 0.3;
      box(0.025, 0.14, (2.04 / stripes) * 0.86, color, x * 0.635, 1.97, z, 0.8);
    }
  }
  add(new THREE.SphereGeometry(0.075, 7, 6), bulbMat, 0, 1.86, 0.4);
  add(new THREE.SphereGeometry(0.06, 7, 6), bulbMat, 0, 1.86, -0.6);
  return group;
}

/** The long board over the fish restaurant. */
export function fishSign() {
  const board = document.createElement("canvas");
  board.width = 1024;
  board.height = 168;
  const g = board.getContext("2d");
  if (!g) return null;
  g.fillStyle = "#0d3f63";
  g.fillRect(0, 0, 1024, 168);
  g.strokeStyle = "#f2c14e";
  g.lineWidth = 8;
  g.strokeRect(8, 8, 1008, 152);
  g.fillStyle = "#ffe9a8";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.direction = "rtl";
  g.font = "800 104px Cairo, 'Noto Naskh Arabic', Tahoma, sans-serif";
  g.fillText("مطعم السمك", 512, 88);
  const tex = new THREE.CanvasTexture(board);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** What every stall is put together with. Metal and bulbs keep their own look, and the rest can be baked into one mesh. */
function stallKit(paint: Paint, bulbMat: THREE.Material) {
  const group = new THREE.Group();
  const shiny: THREE.Object3D[] = [];
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number, turn?: [number, number, number]) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    if (turn) mesh.rotation.set(...turn);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    if (material === bulbMat || (material as THREE.MeshStandardMaterial).metalness > 0.3) shiny.push(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number, color: number, x: number, y: number, z: number, rough = 0.65, metal = 0.05) =>
    add(new THREE.BoxGeometry(w, h, d), paint(color, rough, metal), x, y, z);
  return { group, shiny, add, box };
}

/** The fish restaurant: a blue front on the sidewalk, fish on ice, and a charcoal grill. It opens toward -x. */
function fishHouse(paint: Paint, bulbMat: THREE.Material, sign?: THREE.Material) {
  const { group, shiny, add, box } = stallKit(paint, bulbMat);
  const BLUE = 0x17689c;
  const WHITE = 0xf6f8f6;

  box(1.5, 0.1, 4, 0x8fa9b5, 0, 0.05, 0);
  box(0.1, 2.5, 4, WHITE, 0.72, 1.25, 0);
  for (const z of [-1.95, 1.95]) box(1.3, 2.5, 0.1, BLUE, 0.1, 1.25, z);
  for (let i = 0; i < 6; i++) box(0.03, 0.34, 0.62, i % 2 ? 0x8fd0e6 : BLUE, 0.66, 0.34, -1.63 + i * 0.65);
  box(1.6, 0.1, 4.1, BLUE, 0, 2.52, 0);
  if (sign) {
    box(0.1, 0.62, 3.5, 0x0d3f63, -0.72, 2.86, 0);
    add(new THREE.PlaneGeometry(3.4, 0.56), sign, -0.776, 2.86, 0, [0, -Math.PI / 2, 0]).castShadow = false;
  }
  for (let i = 0; i < 9; i++) box(0.78, 0.04, 0.44, i % 2 ? WHITE : 0x2a90c8, -1.02, 2.3, -1.77 + i * 0.443, 0.85).rotation.z = 0.32;

  // The counter: crushed ice, and the catch of the day on it.
  box(0.62, 0.78, 2.5, BLUE, -0.42, 0.44, -0.6);
  box(0.7, 0.05, 2.56, STEEL, -0.42, 0.86, -0.6, 0.25, 0.75);
  box(0.6, 0.1, 2.4, 0xeaf6fb, -0.42, 0.93, -0.6, 0.35).rotation.z = 0.12;
  const skins = [0x9fb4c2, 0xe08a6a, 0x7f97a8, 0xc9d3d8];
  for (let i = 0; i < 14; i++) {
    const z = -1.66 + (i % 7) * 0.35;
    const x = i < 7 ? -0.56 : -0.28;
    const skin = paint(skins[i % 4]!, 0.3, 0.25);
    const fish = add(new THREE.SphereGeometry(0.1, 8, 6), skin, x, 1.01 + (i < 7 ? 0 : 0.03), z);
    fish.scale.set(1.5, 0.45, 0.6);
    const tail = add(new THREE.ConeGeometry(0.06, 0.1, 3), skin, x + 0.18, 1.01 + (i < 7 ? 0 : 0.03), z, [0, 0, Math.PI / 2]);
    tail.scale.z = 0.35;
  }
  for (let i = 0; i < 5; i++) add(new THREE.SphereGeometry(0.045, 7, 5), paint(0xf2d33a, 0.5), -0.14, 1.06, -1.5 + i * 0.45);

  // The grill, with coals under the rack and two fish on it.
  box(0.62, 0.5, 1.0, 0x2a2c30, -0.42, 0.7, 1.28, 0.6, 0.2);
  for (const x of [-0.66, -0.18]) for (const z of [0.86, 1.7]) box(0.05, 0.45, 0.05, 0x2a2c30, x, 0.25, z);
  add(new THREE.BoxGeometry(0.5, 0.03, 0.88), bulbMat, -0.42, 0.945, 1.28);
  for (let i = 0; i < 7; i++) box(0.56, 0.018, 0.018, STEEL, -0.42, 1.02, 0.92 + i * 0.12, 0.3, 0.8);
  for (const z of [1.08, 1.45]) add(new THREE.SphereGeometry(0.13, 8, 6), paint(0x8a5a34, 0.6), -0.42, 1.06, z).scale.set(1.5, 0.4, 0.6);

  // A life ring, hanging bulbs, and crates from the harbour.
  add(new THREE.TorusGeometry(0.2, 0.06, 8, 18), paint(0xe0432f, 0.5), 0.64, 1.75, 0.95, [0, Math.PI / 2, 0]);
  for (const z of [-1.2, 0, 1.2]) add(new THREE.SphereGeometry(0.07, 7, 6), bulbMat, -0.5, 2.2, z);
  for (const [x, y, z] of [[0.35, 0.27, 1.5], [0.35, 0.6, 1.5], [0.35, 0.27, 0.85]] as const) box(0.5, 0.3, 0.55, 0x2f9ab0, x, y, z, 0.8);
  group.userData.shiny = shiny;
  return group;
}

/** The country café: a reed roof on palm trunks, a tea stove, and low chairs round a tray. It opens toward -x. */
function cafeHut(paint: Paint, bulbMat: THREE.Material) {
  const { group, shiny, add, box } = stallKit(paint, bulbMat);
  const REED = [0xc9a45c, 0xb8924c, 0xd6b46e];
  box(2.2, 0.08, 4.6, 0xb79a6a, 0.2, 0.04, 0);
  for (const x of [-0.72, 1.2]) for (const z of [-2.1, 2.1]) add(new THREE.CylinderGeometry(0.075, 0.1, 2.5, 7), paint(0x7a5b3a, 0.9), x, 1.25, z);
  for (let i = 0; i < 16; i++) box(2.5, 0.07, 0.3, REED[i % 3]!, 0.24, 2.52 + (i % 2) * 0.03, -2.25 + i * 0.3, 0.95).rotation.z = 0.05;
  for (let i = 0; i < 14; i++) box(0.05, 0.3 + (i % 3) * 0.07, 0.3, REED[(i + 1) % 3]!, -1.0, 2.3, -2.1 + i * 0.32, 0.95);
  // The back wall of whitewashed brick, with a shelf of glasses.
  box(0.14, 1.5, 4.3, 0xe9e2d0, 1.2, 0.8, 0);
  box(0.16, 0.34, 4.32, 0x2f7f9a, 1.19, 0.24, 0);
  box(0.3, 0.05, 1.7, 0x8a5a34, 1.0, 1.3, -1.1);
  for (let i = 0; i < 8; i++) add(new THREE.CylinderGeometry(0.045, 0.035, 0.13, 7), paint(i % 2 ? 0xb5451c : 0xdfe8ea, 0.3), 1.0, 1.39, -1.8 + i * 0.2);
  // The stove: a copper tray, a big kettle and two small pots.
  box(0.6, 0.72, 1.1, 0x8a5a34, 0.72, 0.44, -1.2);
  box(0.64, 0.04, 1.14, COPPER, 0.72, 0.82, -1.2, 0.3, 0.75);
  add(new THREE.SphereGeometry(0.19, 12, 9), paint(STEEL, 0.25, 0.8), 0.72, 1.0, -1.4);
  add(new THREE.CylinderGeometry(0.03, 0.05, 0.24, 6), paint(STEEL, 0.25, 0.8), 0.5, 1.06, -1.4, [0, 0, 0.9]);
  for (const z of [-1.0, -0.82]) add(new THREE.CylinderGeometry(0.06, 0.08, 0.14, 8), paint(COPPER, 0.25, 0.8), 0.72, 0.92, z);
  // Two low tables with reed chairs.
  for (const z of [0.1, 1.45]) {
    add(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 14), paint(COPPER, 0.3, 0.7), 0.2, 0.56, z);
    add(new THREE.CylinderGeometry(0.05, 0.16, 0.48, 7), paint(0x5b3a22, 0.8), 0.2, 0.3, z);
    for (const dz of [-0.09, 0.1]) add(new THREE.CylinderGeometry(0.04, 0.03, 0.11, 7), paint(0xb5451c, 0.3), 0.2 + dz, 0.64, z + dz);
    for (const [dx, dz, turn] of [[-0.55, 0, 0], [0.55, 0, Math.PI], [0, 0.56, Math.PI / 2]] as const) {
      const seat = new THREE.Group();
      seat.position.set(0.2 + dx, 0, z + dz);
      seat.rotation.y = turn;
      group.add(seat);
      const part = (w: number, h: number, d: number, color: number, x: number, y: number) => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paint(color, 0.9, 0));
        mesh.position.set(x, y, 0);
        mesh.castShadow = true;
        seat.add(mesh);
      };
      part(0.36, 0.06, 0.36, 0xd2ac66, 0, 0.36);
      part(0.05, 0.44, 0.36, 0x7a4a2c, -0.18, 0.6);
      part(0.05, 0.34, 0.32, 0x7a4a2c, 0.14, 0.18);
      part(0.05, 0.34, 0.32, 0x7a4a2c, -0.14, 0.18);
    }
  }
  // Clay water jars on a stand, in the shade.
  for (const z of [1.5, 1.85]) {
    add(new THREE.SphereGeometry(0.17, 10, 8), paint(0xb5653a, 0.85), 0.95, 0.5, z).scale.y = 1.35;
    add(new THREE.CylinderGeometry(0.06, 0.08, 0.14, 8), paint(0xb5653a, 0.85), 0.95, 0.76, z);
  }
  for (const z of [-1, 1]) add(new THREE.SphereGeometry(0.07, 7, 6), bulbMat, -0.2, 2.3, z);
  group.userData.shiny = shiny;
  return group;
}

/** The koshary cart: a glass front, a shining dome, steel pots of rice, pasta and lentils, and a wall of bowls. */
function kosharyCart(paint: Paint, bulbMat: THREE.Material, sign?: THREE.Material) {
  const { group, shiny, add, box } = stallKit(paint, bulbMat);
  const round = (top: number, bottom: number, h: number, color: number, x: number, y: number, z: number, sides = 12, rough = 0.6, metal = 0.05) =>
    add(new THREE.CylinderGeometry(top, bottom, h, sides), paint(color, rough, metal), x, y, z);
  const BLUE = 0x1565a8;
  const RED = 0xd4302a;
  const GOLD = 0xe8b23a;

  // Body in blue with gold trim and painted diamonds.
  box(1.04, 0.64, 2.0, BLUE, 0, 0.62, 0, 0.4, 0.1);
  for (const y of [0.32, 0.92]) box(1.09, 0.06, 2.05, GOLD, 0, y, 0, 0.32, 0.55);
  for (const x of [-0.525, 0.525]) for (let k = 0; k < 5; k++) box(0.02, 0.15, 0.15, k % 2 ? 0xf7f1e6 : RED, x, 0.42, -0.8 + k * 0.4, 0.5).rotation.x = Math.PI / 4;
  if (sign) for (const side of [-1, 1]) {
    const board = add(new THREE.PlaneGeometry(1.5, 0.34), sign, side * 0.533, 0.7, 0, [0, (side * Math.PI) / 2, 0]);
    board.castShadow = false;
  }
  box(1.2, 0.05, 2.12, STEEL, 0, 0.97, 0, 0.22, 0.8);
  // Four spoked wheels.
  for (const x of [-0.57, 0.57]) for (const z of [-0.62, 0.62]) {
    add(new THREE.TorusGeometry(0.24, 0.042, 5, 14), paint(0x1c1c1e, 0.8), x, 0.28, z, [0, Math.PI / 2, 0]);
    add(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 6), paint(GOLD, 0.32, 0.55), x, 0.28, z, [0, 0, Math.PI / 2]);
    for (let spoke = 0; spoke < 3; spoke++) box(0.024, 0.44, 0.03, RED, x, 0.28, z).rotation.x = (spoke * Math.PI) / 3;
  }
  for (const x of [-0.42, 0.42]) add(new THREE.CylinderGeometry(0.025, 0.025, 0.4, 5), paint(STEEL, 0.22, 0.8), x, 0.88, -1.18, [Math.PI / 2, 0, 0]);

  // The big pot under a polished dome, half open so the koshary shows.
  round(0.43, 0.38, 0.26, STEEL, 0, 1.12, 0.52, 18, 0.22, 0.8);
  round(0.45, 0.45, 0.035, GOLD, 0, 1.25, 0.52, 18, 0.32, 0.55);
  add(new THREE.SphereGeometry(0.4, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2), paint(0xb9793f, 0.9), 0, 1.24, 0.52).scale.y = 0.62;
  const bits = [0xf0d9a0, 0x5b3a22, 0xe9c77a, 0xd8402c, 0xf4e6c0, 0x3b2416];
  for (let k = 0; k < 26; k++) {
    const turn = k * 2.4;
    const far = 0.05 + (k / 26) * 0.31;
    const y = 1.25 + 0.248 * Math.sqrt(Math.max(0, 1 - (far / 0.4) ** 2));
    const bit = box(0.1, 0.03, 0.035, bits[k % bits.length]!, Math.cos(turn) * far, y, 0.52 + Math.sin(turn) * far, 0.7);
    bit.rotation.set(0.2, turn, 0.3);
  }
  // The open lid leans at the back of the pot.
  const lid = add(new THREE.SphereGeometry(0.42, 16, 7, 0, Math.PI * 2, 0, Math.PI / 2), paint(STEEL, 0.22, 0.8), 0, 1.36, 0.12, [-1.15, 0, 0]);
  lid.scale.y = 0.75;
  add(new THREE.SphereGeometry(0.05, 8, 6), paint(GOLD, 0.32, 0.55), 0, 1.5, -0.17);

  // Trays: rice, pasta, lentils, chickpeas and fried onion.
  const trays = [0xf6efdd, 0xe8b95e, 0x6b4226, 0xe6c98a, 0x4a2814];
  trays.forEach((color, i) => {
    const z = -0.28 - (i % 3) * 0.25;
    const x = i < 3 ? -0.33 : 0.33;
    box(0.36, 0.1, 0.22, STEEL, x, 1.04, z, 0.22, 0.8);
    box(0.31, 0.06, 0.17, color, x, 1.085, z, 0.9);
  });
  // Bowls in two leaning towers, and bottles of sauce, garlic vinegar and chili.
  for (let k = 0; k < 9; k++) for (const x of [0.24, 0.42]) round(0.085, 0.055, 0.035, STEEL, x, 1.02 + k * 0.036, -0.86, 9, 0.22, 0.8);
  [0xc8261c, 0xf0d060, 0xe0501c].forEach((color, i) => {
    round(0.045, 0.05, 0.2, color, -0.42 + i * 0.13, 1.1, -0.9, 7, 0.3);
    round(0.015, 0.03, 0.07, 0xf7f1e6, -0.42 + i * 0.13, 1.23, -0.9, 6, 0.4);
  });

  // Roof on four gold posts, red and white, with a fringe and a dome on top.
  for (const x of [-0.53, 0.53]) for (const z of [-0.98, 0.98]) add(new THREE.CylinderGeometry(0.026, 0.026, 1.12, 6), paint(GOLD, 0.32, 0.55), x, 1.52, z);
  box(1.3, 0.05, 2.26, 0xf7f1e6, 0, 2.1, 0, 0.6);
  for (const x of [-0.66, 0.66]) for (let k = 0; k < 9; k++) box(0.03, 0.17, 0.225, k % 2 ? 0xf7f1e6 : RED, x, 2.01, -1.0 + k * 0.25, 0.7);
  for (const z of [-1.14, 1.14]) for (let k = 0; k < 5; k++) box(0.235, 0.17, 0.03, k % 2 ? 0xf7f1e6 : BLUE, -0.5 + k * 0.25, 2.01, z, 0.7);
  if (sign) for (const side of [-1, 1]) {
    box(0.05, 0.36, 1.66, GOLD, side * 0.6, 2.3, 0, 0.32, 0.55);
    const board = add(new THREE.PlaneGeometry(1.58, 0.31), sign, side * 0.63, 2.3, 0, [0, (side * Math.PI) / 2, 0]);
    board.castShadow = false;
  }
  add(new THREE.SphereGeometry(0.075, 7, 6), bulbMat, 0, 1.98, 0.5);
  add(new THREE.SphereGeometry(0.06, 7, 6), bulbMat, 0, 1.98, -0.55);
  group.userData.shiny = shiny;
  return group;
}

/** The painted name board of the koshary cart. */
export function kosharySign() {
  const board = document.createElement("canvas");
  board.width = 512;
  board.height = 112;
  const g = board.getContext("2d");
  if (!g) return null;
  g.fillStyle = "#c9201c";
  g.fillRect(0, 0, 512, 112);
  g.strokeStyle = "#ffd75a";
  g.lineWidth = 8;
  g.strokeRect(6, 6, 500, 100);
  g.direction = "rtl";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "800 66px Cairo, Noto Naskh Arabic, sans-serif";
  g.lineWidth = 10;
  g.lineJoin = "round";
  g.strokeStyle = "#5a0b08";
  g.strokeText("كشري الأسطى", 256, 60);
  g.fillStyle = "#fff2a8";
  g.fillText("كشري الأسطى", 256, 60);
  const tex = new THREE.CanvasTexture(board);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** A round marker with a drawing on it, small enough to leave the road clear. */
export function iconTexture(kind: FoodKind | "fork" | "pin") {
  const board = document.createElement("canvas");
  board.width = 128;
  board.height = 128;
  const g = board.getContext("2d");
  if (!g) return null;
  g.lineCap = "round";
  g.fillStyle = kind === "foul" ? "#2f6b3a" : kind === "liver" ? "#9c2f2a" : kind === "koshary" ? "#1565a8" : kind === "fish" ? "#0e86b4" : kind === "iftar" ? "#4b2a86" : kind === "cafe" ? "#7a4a2c" : kind === "fork" ? "#f2c14e" : "#ffffff";
  g.beginPath();
  g.arc(64, 64, 56, 0, Math.PI * 2);
  g.fill();
  g.lineWidth = 7;
  g.strokeStyle = kind === "fork" ? "#12100e" : "#fff8e8";
  if (kind === "pin") g.strokeStyle = "#12100e";
  g.stroke();
  if (kind === "foul") {
    g.fillStyle = "#e39a56";
    g.beginPath();
    g.ellipse(64, 76, 28, 24, 0, 0, Math.PI * 2);
    g.fill();
    g.fillRect(54, 34, 20, 24);
    g.fillRect(48, 30, 32, 8);
  } else if (kind === "cafe") {
    // A glass of tea on its saucer.
    g.fillStyle = "#c4501c";
    g.beginPath();
    g.moveTo(44, 40);
    g.lineTo(84, 40);
    g.lineTo(77, 86);
    g.lineTo(51, 86);
    g.fill();
    g.fillStyle = "#fff8e8";
    g.fillRect(36, 88, 56, 8);
    g.fillRect(44, 34, 40, 8);
  } else if (kind === "liver") {
    g.fillStyle = "#26282b";
    g.beginPath();
    g.ellipse(56, 70, 32, 18, 0, 0, Math.PI * 2);
    g.fill();
    g.fillRect(84, 64, 28, 9);
    g.fillStyle = "#f0a020";
    for (const [x, y] of [[44, 66], [58, 74], [68, 64]] as const) {
      g.beginPath();
      g.arc(x, y, 6, 0, Math.PI * 2);
      g.fill();
    }
  } else if (kind === "koshary") {
    // A full bowl with a red spoon of sauce on top.
    g.fillStyle = "#c98a48";
    g.beginPath();
    g.ellipse(64, 64, 32, 26, 0, Math.PI, 0);
    g.fill();
    g.fillStyle = "#4a2814";
    for (const [x, y] of [[48, 54], [62, 46], [78, 54], [56, 60], [72, 60]] as const) g.fillRect(x, y, 11, 4);
    g.fillStyle = "#d8301c";
    g.beginPath();
    g.ellipse(64, 43, 14, 6, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#eef2f5";
    g.beginPath();
    g.moveTo(26, 64);
    g.lineTo(102, 64);
    g.lineTo(86, 98);
    g.lineTo(42, 98);
    g.closePath();
    g.fill();
  } else if (kind === "fish") {
    g.fillStyle = "#f4f8fa";
    g.beginPath();
    g.ellipse(56, 64, 30, 17, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(80, 64);
    g.lineTo(104, 46);
    g.lineTo(104, 82);
    g.closePath();
    g.fill();
    g.fillStyle = "#12303f";
    g.beginPath();
    g.arc(42, 60, 4, 0, Math.PI * 2);
    g.fill();
  } else if (kind === "iftar") {
    g.fillStyle = "#ffd35c";
    g.beginPath();
    g.arc(60, 64, 32, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#4b2a86";
    g.beginPath();
    g.arc(74, 56, 27, 0, Math.PI * 2);
    g.fill();
  } else if (kind === "fork") {
    g.strokeStyle = "#12100e";
    g.lineWidth = 6;
    for (const x of [38, 47, 56]) {
      g.beginPath();
      g.moveTo(x, 34);
      g.lineTo(x, 54);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(38, 56);
    g.lineTo(56, 56);
    g.moveTo(47, 56);
    g.lineTo(47, 96);
    g.moveTo(82, 34);
    g.lineTo(82, 96);
    g.stroke();
    g.fillStyle = "#12100e";
    g.beginPath();
    g.ellipse(80, 46, 9, 16, 0, 0, Math.PI * 2);
    g.fill();
  } else {
    g.fillStyle = "#12100e";
    g.beginPath();
    g.arc(64, 48, 14, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(64, 88, 25, 21, 0, Math.PI, 0);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(board);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** `dx`/`dz` point from the cart to the road, the way the steam leans. */
export type SteamSource = { x: number; y: number; z: number; dx: number; dz: number; smoky: boolean };

/** Soft steam over the carts closest to the player. One draw call for all of it. */
export function makeSteam(perCart = 12, carts = 3) {
  const count = perCart * carts;
  const board = document.createElement("canvas");
  board.width = 64;
  board.height = 64;
  const g = board.getContext("2d");
  if (g) {
    const soft = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    soft.addColorStop(0, "rgba(255,255,255,0.9)");
    soft.addColorStop(0.5, "rgba(255,255,255,0.3)");
    soft.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = soft;
    g.fillRect(0, 0, 64, 64);
  }
  const map = new THREE.CanvasTexture(board);
  const geometry = new THREE.BufferGeometry();
  const spots = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
  const tints = new THREE.BufferAttribute(new Float32Array(count * 4), 4);
  spots.setUsage(THREE.DynamicDrawUsage);
  tints.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("position", spots);
  geometry.setAttribute("color", tints);
  const material = new THREE.PointsMaterial({ map, size: 0.95, transparent: true, depthWrite: false, vertexColors: true });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  return {
    points,
    update(time: number, sources: SteamSource[], brightness: number) {
      for (let i = 0; i < count; i++) {
        const source = sources[Math.floor(i / perCart)];
        if (!source) {
          tints.setXYZW(i, 0, 0, 0, 0);
          continue;
        }
        const seed = i * 1.618;
        const age = (time * (source.smoky ? 0.42 : 0.3) + seed) % 1;
        const drift = Math.sin(time * 0.9 + seed * 5) * 0.14 * age;
        // It leans out from under the canopy instead of hiding behind it.
        const lean = age * 1.25;
        spots.setXYZ(i, source.x + drift + source.dx * lean, source.y + age * 1.15, source.z + Math.cos(time * 0.7 + seed * 3) * 0.14 * age + source.dz * lean);
        const shade = (source.smoky ? 0.72 : 1) * brightness;
        tints.setXYZW(i, shade, shade, shade, Math.min(1, age * 7) * (1 - age) * (source.smoky ? 0.8 : 0.9));
      }
      spots.needsUpdate = true;
      tints.needsUpdate = true;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      map.dispose();
    },
  };
}

export function makeStars(count = 400) {
  const spots = new Float32Array(count * 3);
  let seed = 20261;
  const next = () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < count; i++) {
    const turn = next() * Math.PI * 2;
    const up = 0.1 + next() * 0.88;
    const flat = Math.sqrt(1 - up * up);
    spots.set([Math.cos(turn) * flat * 190, up * 190, Math.sin(turn) * flat * 190], i * 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(spots, 3));
  const material = new THREE.PointsMaterial({ color: 0xffffff, size: 1.7, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.visible = false;
  return points;
}

type PaintSpot = { id: string; x: number; z: number; rx: number; rz: number; tx: number; tz: number; color?: number };

/** Dashed parking boxes on the asphalt. All of them cost two draw calls. */
export function buildBayPaint(bays: PaintSpot[], half: { long: number; wide: number }) {
  const lines: Array<[number, number, number, number]> = [];
  const thick = 0.1;
  const dashes = (length: number, count: number, add: (at: number, size: number) => void) => {
    const step = (length * 2) / count;
    for (let i = 0; i < count; i++) add(-length + step * (i + 0.5), step * 0.62);
  };
  dashes(half.long, 5, (at, size) => lines.push([-half.wide, at, thick, size], [half.wide, at, thick, size]));
  dashes(half.wide, 4, (at, size) => lines.push([at, -half.long, size, thick], [at, half.long, size, thick]));
  const flat = (rects: Array<[number, number, number, number]>) => {
    const spots: number[] = [];
    for (const [x, z, w, d] of rects) {
      const [l, r, b, f] = [x - w / 2, x + w / 2, z - d / 2, z + d / 2];
      spots.push(l, 0, b, l, 0, f, r, 0, f, l, 0, b, r, 0, f, r, 0, b);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(spots, 3));
    return geometry;
  };
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const fillMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.16, depthWrite: false });
  const border = new THREE.InstancedMesh(flat(lines), lineMat, Math.max(1, bays.length));
  const fill = new THREE.InstancedMesh(flat([[0, 0, half.wide * 2, half.long * 2]]), fillMat, Math.max(1, bays.length));
  const group = new THREE.Group();
  const matrix = new THREE.Matrix4();
  const up = new THREE.Vector3(0, 1, 0);
  const idle = new THREE.Color(0xf5d04a);
  const busy = new THREE.Color(0x22c55e);
  const color = new THREE.Color();
  bays.forEach((bay, i) => {
    matrix.makeBasis(new THREE.Vector3(bay.rx, 0, bay.rz), up, new THREE.Vector3(bay.tx, 0, bay.tz));
    for (const [mesh, y] of [[border, 0.105], [fill, 0.095]] as const) {
      matrix.setPosition(bay.x, y, bay.z);
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, bay.color === undefined ? idle : color.setHex(bay.color));
    }
  });
  for (const mesh of [border, fill]) {
    mesh.count = bays.length;
    mesh.frustumCulled = false;
    group.add(mesh);
  }
  let lit = "";
  return {
    group,
    /** The bay with this id turns green and pulses. */
    update(id: string, time: number) {
      if (!id && !lit) return;
      const pulse = 1 + Math.sin(time * 7) * 0.3;
      bays.forEach((bay, i) => {
        if (bay.id !== id && bay.id !== lit) return;
        const on = bay.id === id;
        (on ? color.copy(busy) : bay.color === undefined ? color.copy(idle) : color.setHex(bay.color)).multiplyScalar(on ? pulse : 1);
        border.setColorAt(i, color);
        fill.setColorAt(i, color);
      });
      lit = id;
      for (const mesh of [border, fill]) if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
    dispose() {
      for (const mesh of [border, fill]) {
        mesh.geometry.dispose();
        mesh.dispose();
      }
      lineMat.dispose();
      fillMat.dispose();
    },
  };
}

/** A short shower of sparks for the workshop. */
export function makeSparks(count = 26) {
  const geometry = new THREE.BufferGeometry();
  const spots = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
  geometry.setAttribute("position", spots);
  const material = new THREE.PointsMaterial({ color: 0xffb340, size: 0.09, transparent: true, depthWrite: false });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.visible = false;
  const pace = new Float32Array(count * 3);
  let left = 0;
  return {
    points,
    burst(x: number, y: number, z: number) {
      left = 1;
      points.visible = true;
      for (let i = 0; i < count; i++) {
        const turn = Math.random() * Math.PI * 2;
        const push = 1 + Math.random() * 2.2;
        spots.setXYZ(i, x + Math.cos(turn) * 0.7, y, z + Math.sin(turn) * 0.7);
        pace.set([Math.cos(turn) * push, 1.4 + Math.random() * 2.6, Math.sin(turn) * push], i * 3);
      }
      spots.needsUpdate = true;
    },
    update(dt: number) {
      if (left <= 0) return;
      left -= dt;
      points.visible = left > 0;
      material.opacity = Math.max(0, left);
      for (let i = 0; i < count; i++) {
        pace[i * 3 + 1]! -= 9 * dt;
        spots.setXYZ(i, spots.getX(i) + pace[i * 3]! * dt, Math.max(0.05, spots.getY(i) + pace[i * 3 + 1]! * dt), spots.getZ(i) + pace[i * 3 + 2]! * dt);
      }
      spots.needsUpdate = true;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
