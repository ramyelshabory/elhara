import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { newPerson } from "./cast.ts";
import type { CharacterFile } from "./character-animator.ts";
import { WALK_SPEED, type FrontKind, type Step } from "./delivery.ts";

const paint = new THREE.Color();

function tinted(shape: THREE.BufferGeometry, hex: number, shade = 1) {
  const flat = shape.index ? shape.toNonIndexed() : shape;
  flat.deleteAttribute("uv");
  paint.setHex(hex).multiplyScalar(shade);
  const count = flat.attributes.position!.count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) colors.set([paint.r, paint.g, paint.b], i * 3);
  flat.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return flat;
}
const box = (w: number, h: number, d: number, x: number, y: number, z: number, hex: number, shade = 1, tilt = 0) => {
  const shape = new THREE.BoxGeometry(w, h, d);
  if (tilt) shape.rotateX(tilt);
  return tinted(shape.translate(x, y, z), hex, shade);
};
const ball = (r: number, x: number, y: number, z: number, hex: number) => tinted(new THREE.SphereGeometry(r, 7, 5).translate(x, y, z), hex);
const rod = (r: number, long: number, x: number, y: number, z: number, hex: number, lying = true) => {
  const shape = new THREE.CylinderGeometry(r, r, long, 8);
  if (lying) shape.rotateZ(Math.PI / 2);
  return tinted(shape.translate(x, y, z), hex);
};

/** One piece of each kind of goods, standing on zero, small enough for two arms. */
const GOODS: Record<string, () => THREE.BufferGeometry[]> = {
  خضار: () => [box(0.6, 0.24, 0.42, 0, 0.12, 0, 0xb98548), ...[-0.2, 0, 0.2].flatMap((x, i) => [ball(0.1, x, 0.27, -0.09, [0xd23c2a, 0x4f9a3a, 0xf0a020][i]!), ball(0.1, x, 0.27, 0.1, [0x4f9a3a, 0xf2d04a, 0xd23c2a][i]!)])],
  أسمنت: () => [0, 1].flatMap((i) => [tinted(new THREE.SphereGeometry(0.5, 10, 6).scale(0.66, 0.24, 0.46).translate(0, 0.12 + i * 0.17, 0), 0xa39c8e, 1 - i * 0.06), box(0.26, 0.02, 0.24, 0, 0.23 + i * 0.17, 0, 0x7a3a2a)]),
  أجهزة: () => [box(0.56, 0.38, 0.4, 0, 0.19, 0, 0xf1f3f4), box(0.34, 0.26, 0.02, -0.07, 0.2, 0.205, 0x20262c), box(0.08, 0.26, 0.02, 0.18, 0.2, 0.205, 0x9aa4ac)],
  كراتين: () => [box(0.56, 0.38, 0.42, 0, 0.19, 0, 0xc08a52), box(0.1, 0.385, 0.425, 0, 0.19, 0, 0xe3c48c)],
  موبيليا: () => [box(0.44, 0.06, 0.42, 0, 0.36, 0, 0x8c5a3c), box(0.44, 0.44, 0.05, 0, 0.6, -0.19, 0x7a4a2c), ...[-0.18, 0.18].flatMap((x) => [-0.17, 0.17].map((z) => box(0.05, 0.34, 0.05, x, 0.17, z, 0x6b3f24)))],
  مياه: () => [...[-0.18, 0, 0.18].flatMap((x) => [-0.09, 0.09].map((z) => rod(0.075, 0.34, x, 0.17, z, 0x7fc4ea, false))), box(0.54, 0.12, 0.37, 0, 0.2, 0, 0x2f7fc0), ...[-0.18, 0, 0.18].flatMap((x) => [-0.09, 0.09].map((z) => rod(0.03, 0.05, x, 0.36, z, 0xf4f6f8, false)))],
  حدايد: () => [...[0, 1, 2, 3, 4].map((i) => rod(0.035, 0.95, 0, 0.05 + (i % 2) * 0.07, -0.14 + i * 0.07, i % 2 ? 0x7d868e : 0x9aa4ac)), box(0.05, 0.17, 0.36, -0.26, 0.08, 0, 0xc8402f), box(0.05, 0.17, 0.36, 0.26, 0.08, 0, 0xc8402f)],
  قماش: () => [rod(0.12, 0.72, 0, 0.12, -0.13, 0xc23b5a), rod(0.12, 0.72, 0, 0.12, 0.13, 0x2f8f7a), rod(0.12, 0.72, 0, 0.33, 0, 0xe0a81c)],
  فراخ: () => [box(0.58, 0.05, 0.42, 0, 0.03, 0, 0xe07a32), box(0.58, 0.05, 0.42, 0, 0.36, 0, 0xe07a32), ...[-0.27, -0.09, 0.09, 0.27].flatMap((x) => [-0.19, 0.19].map((z) => box(0.03, 0.32, 0.03, x, 0.19, z, 0xe07a32))), ball(0.12, -0.12, 0.17, 0, 0xf7f4ea), ball(0.12, 0.13, 0.17, 0.02, 0xf7f4ea), ball(0.04, -0.12, 0.3, 0.05, 0xd23c2a)],
  كتب: () => [0x2f4f6b, 0xb7432f, 0x2f8f5b, 0xe0a81c, 0x6b3f8c].map((hex, i) => box(0.44, 0.075, 0.32, ((i * 7) % 3) * 0.02 - 0.02, 0.04 + i * 0.077, 0, hex)),
  بيتزا: () => [box(0.44, 0.07, 0.44, 0, 0.04, 0, 0xf1e6d0), box(0.44, 0.07, 0.44, 0.01, 0.115, 0, 0xe8dcc2), box(0.24, 0.005, 0.24, 0.01, 0.153, 0, 0xc8402f)],
  فطير: () => [box(0.42, 0.09, 0.42, 0, 0.05, 0, 0xf4efe2), box(0.43, 0.03, 0.12, 0, 0.09, 0, 0xd8a03c)],
  عصير: () => [box(0.38, 0.06, 0.22, 0, 0.03, 0, 0xb98548), ...[-0.11, 0.11].flatMap((x, i) => [rod(0.075, 0.24, x, 0.17, 0, [0xf0a020, 0xd8347f][i]!, false), rod(0.08, 0.03, x, 0.3, 0, 0xf4f6f8, false), rod(0.012, 0.14, x + 0.02, 0.37, 0, 0x2f8f5b, false)])],
};
/** What riders stop for on the way. */
Object.assign(GOODS, {
  قهوة: () => [rod(0.085, 0.2, 0, 0.1, 0, 0xf4ead8, false), rod(0.09, 0.07, 0, 0.1, 0, 0x8c5a3c, false), rod(0.095, 0.03, 0, 0.215, 0, 0x3a2417, false)],
  دوا: () => [box(0.28, 0.34, 0.16, 0, 0.17, 0, 0xf4f7f5), box(0.05, 0.17, 0.165, 0, 0.19, 0, 0x2f9f5b), box(0.16, 0.055, 0.165, 0, 0.19, 0, 0x2f9f5b)],
  حلويات: () => [box(0.42, 0.14, 0.32, 0, 0.07, 0, 0xf7dbe6), box(0.05, 0.146, 0.325, 0, 0.073, 0, 0xd8347f), box(0.425, 0.146, 0.05, 0, 0.073, 0, 0xd8347f), ball(0.06, 0, 0.17, 0, 0xd8347f)],
  // A gift bag with a little golden pyramid looking out of it.
  هدايا: () => [box(0.34, 0.34, 0.2, 0, 0.17, 0, 0x7a1f5c), box(0.345, 0.06, 0.205, 0, 0.2, 0, 0xf2c14e), tinted(new THREE.ConeGeometry(0.13, 0.2, 4).rotateY(Math.PI / 4).translate(0, 0.43, 0), 0xe8b33a)],
});
/** Brass lamps, rugs, papyrus and small pyramids: the front of a bazaar, twice as wide as a shop. */
function bazaarShape() {
  const parts = [
    box(6.4, 3.1, 0.12, 0, 1.55, -0.5, 0xcfa56a),
    ...[-3.1, 3.1].flatMap((x) => [rod(0.17, 3, x, 1.5, 0.42, 0xe3cfa0, false), box(0.55, 0.22, 0.55, x, 3.05, 0.42, 0xd8a83c), box(0.5, 0.2, 0.5, x, 0.1, 0.42, 0xb98a4a)]),
    ...Array.from({ length: 14 }, (_, i) => box(0.455, 0.05, 1.3, -2.96 + i * 0.455, 2.72, 0.12, [0x8a1f2b, 0xf2c14e, 0x1f5f6b][i % 3]!, 1, 0.22)),
    box(3.6, 0.1, 0.8, 0, COUNTER - 0.05, 0, 0x6b3f24), box(3.5, COUNTER - 0.1, 0.66, 0, (COUNTER - 0.1) / 2, -0.02, 0x8a1f2b),
    ...[-1.2, 0, 1.2].map((x) => box(0.5, 0.34, 0.68, x, 0.36, 0, 0xf2c14e)),
    box(5.8, 0.06, 0.3, 0, 1.5, -0.3, 0x6b3f24), box(5.8, 0.06, 0.3, 0, 2.02, -0.3, 0x6b3f24),
  ];
  const pyramid = (x: number, y: number, z: number, r: number) => tinted(new THREE.ConeGeometry(r, r * 1.35, 4).rotateY(Math.PI / 4).translate(x, y + r * 0.675, z), 0xe8c27a);
  for (let i = 0; i < 9; i++) {
    const x = -2.6 + i * 0.65;
    parts.push(i % 3 === 0 ? pyramid(x, 1.53, -0.27, 0.16) : rod(i % 3 === 1 ? 0.07 : 0.1, 0.26, x, 1.66, -0.27, [0xc8862a, 0x2a7f8f][i % 2]!, false), i % 2 ? ball(0.12, x, 2.16, -0.27, 0xd8a83c) : rod(0.06, 0.32, x, 2.2, -0.27, 0x1f5f6b, false));
  }
  // Lamps hang under the cloth, rugs stand at both ends, and papyrus is on the wall.
  for (const [i, x] of [-2.2, -1.1, 0, 1.1, 2.2].entries()) parts.push(rod(0.01, 0.34, x, 2.42, 0.25, 0x6b5a3a, false), ball(0.13, x, 2.18, 0.25, [0xe0a52c, 0xc8402f, 0x2a9d8f][i % 3]!), rod(0.05, 0.05, x, 2.33, 0.25, 0xd8a83c, false));
  for (const [x, hex] of [[-2.45, 0xb7322f], [-2.1, 0x1f5f8a], [2.1, 0xd88a2a], [2.45, 0x6b2f5c]] as const) parts.push(rod(0.15, 1.45, x, 0.73, 0.5, hex, false), rod(0.155, 0.08, x, 1.1, 0.5, 0xf3e3c4, false), rod(0.155, 0.08, x, 0.4, 0.5, 0xf3e3c4, false));
  for (const x of [-2.55, 2.55]) parts.push(box(0.62, 0.8, 0.03, x, 0.98, -0.42, 0xead9a6), box(0.3, 0.42, 0.04, x, 0.98, -0.41, 0x2a6aa3));
  for (const x of [-1.3, -0.85, 0.85, 1.3]) parts.push(pyramid(x, COUNTER, 0.02, Math.abs(x) > 1 ? 0.2 : 0.13));
  // A small camel, which everybody buys in the end.
  const camel = 0xc99a5b;
  parts.push(box(0.34, 0.16, 0.16, 0, COUNTER + 0.25, -0.12, camel), ball(0.1, 0, COUNTER + 0.35, -0.12, camel), box(0.07, 0.28, 0.07, 0.2, COUNTER + 0.38, -0.12, camel), box(0.17, 0.08, 0.08, 0.25, COUNTER + 0.53, -0.12, camel), ...[-0.13, 0.13].flatMap((x) => [-0.17, -0.07].map((z) => box(0.04, 0.2, 0.04, x, COUNTER + 0.1, z, camel))));
  return parts;
}
/** Everything else to eat travels in a paper bag with a coloured band. */
const bag = (hex: number) => [box(0.3, 0.36, 0.2, 0, 0.18, 0, 0xd9b27c), box(0.305, 0.12, 0.205, 0, 0.19, 0, hex), box(0.3, 0.05, 0.04, 0, 0.385, 0, 0xc79f66), box(0.14, 0.02, 0.02, 0, 0.42, 0, 0x8a6a3c)];

const shapes = new Map<string, THREE.BufferGeometry>();
function shape(key: string, build: () => THREE.BufferGeometry[]) {
  let made = shapes.get(key);
  if (!made) {
    const parts = build();
    made = mergeGeometries(parts);
    for (const part of parts) part.dispose();
    shapes.set(key, made);
  }
  return made;
}
export const goodShape = (name: string, color: number) => shape(`good/${name}`, GOODS[name] ?? (() => bag(color)));

const put = (geo: THREE.BufferGeometry, x: number, y: number, z: number, turn = 0) => geo.clone().rotateY(turn).translate(x, y, z);

/** Where the two loose pieces lie on the counter, in the front's own axes. The road is at plus z. */
const PIECE_AT = [-0.42, 0.42];
const COUNTER = 0.78;

/** A shop full of its goods, a restaurant counter with orders ready, or the door of a home. */
function frontShape(kind: FrontKind, name: string, color: number) {
  return shape(`front/${kind}/${kind === "door" ? color % 3 : name}`, () => {
    if (kind === "bazaar") return bazaarShape();
    if (kind === "door") {
      const wood = [0x6b3f24, 0x2f5d43, 0x2f4f6b][color % 3]!;
      return [
        box(2.1, 2.9, 0.16, 0, 1.45, -0.42, 0xe6d3ae),
        box(1.12, 2.2, 0.1, 0, 1.15, -0.32, 0xf4ead2),
        box(0.92, 2.05, 0.1, 0, 1.08, -0.28, wood),
        ...[0.62, 1.55].flatMap((y) => [-0.22, 0.22].map((x) => box(0.32, 0.62, 0.03, x, y, -0.22, wood, 1.35))),
        ball(0.05, 0.36, 1.05, -0.2, 0xe8b23a),
        box(1.5, 0.14, 0.6, 0, 0.07, 0, 0xc9bda4),
        box(0.8, 0.02, 0.36, 0, 0.15, 0.05, 0x8a3a2c),
        box(1.7, 0.08, 0.7, 0, 2.42, -0.06, 0x9c4a32, 1, 0.16),
        ...[-0.85, 0.85].flatMap((x) => [box(0.3, 0.3, 0.3, x, 0.15, 0, 0xb5683f), ball(0.24, x, 0.46, 0, 0x4f8a3c)]),
      ];
    }
    const good = goodShape(name, color);
    const cloth = [0xc8402f, 0x2a6aa3, 0x2f7d4b, 0xe0a81c][Math.abs(color) % 4]!;
    const parts = [
      box(3.2, 2.7, 0.12, 0, 1.35, -0.46, kind === "kitchen" ? 0xf3e3c4 : 0xd9c7a4),
      ...[-1.55, 1.55].map((x) => box(0.1, 2.5, 0.1, x, 1.25, 0.4, 0x6b4a30)),
      ...Array.from({ length: 8 }, (_, i) => box(0.4, 0.05, 1.15, -1.4 + i * 0.4, 2.42, 0.08, i % 2 ? 0xf7f1e4 : cloth, 1, 0.24)),
      box(2.9, 0.08, 0.72, 0, COUNTER - 0.04, 0, 0x9a6a40),
      box(2.8, COUNTER - 0.08, 0.6, 0, (COUNTER - 0.08) / 2, -0.02, kind === "kitchen" ? cloth : 0x7a4f30),
      // A shelf on the wall behind.
      box(2.9, 0.05, 0.3, 0, 1.42, -0.27, 0x9a6a40),
      ...[-1.05, -0.35, 0.35, 1.05].map((x, i) => put(good, x, 1.45, -0.27, i * 0.12 - 0.18)),
    ];
    if (kind === "shop") {
      // More of the same on the ground at both ends.
      for (const x of [-1.08, 1.08]) parts.push(put(good, x, COUNTER, 0, 0.1));
      for (const [x, y] of [[-1.25, 0], [1.25, 0], [1.25, 0.4]] as const) parts.push(put(good, x, y, 0.62, 0.2));
    } else {
      // A hot lamp over the orders, a pot, and a pile of boxes.
      parts.push(rod(0.015, 0.5, 0, 2, 0.1, 0x30363c, false), rod(0.16, 0.12, 0, 1.74, 0.1, 0xe07a32, false), rod(0.17, 0.24, -1.1, COUNTER + 0.12, 0, 0xc3c9ce, false), rod(0.18, 0.03, -1.1, COUNTER + 0.25, 0, 0x8d959c, false), put(good, 1.1, COUNTER, 0, 0.3));
    }
    return parts;
  });
}

const signs = new Map<string, THREE.MeshStandardMaterial>();
function signMaterial(text: string, plate: string) {
  const key = `${plate}/${text}`;
  let made = signs.get(key);
  if (!made) {
    const board = document.createElement("canvas");
    board.width = 512;
    board.height = 96;
    const ctx = board.getContext("2d");
    if (ctx) {
      ctx.fillStyle = plate;
      ctx.fillRect(0, 0, 512, 96);
      ctx.strokeStyle = "#f2c14e";
      ctx.lineWidth = 6;
      ctx.strokeRect(5, 5, 502, 86);
      ctx.fillStyle = "#fff6e0";
      ctx.textAlign = "center";
      ctx.direction = "rtl";
      ctx.font = "800 56px Cairo, sans-serif";
      ctx.fillText(text, 256, 68, 480);
    }
    const map = new THREE.CanvasTexture(board);
    map.colorSpace = THREE.SRGBColorSpace;
    made = new THREE.MeshStandardMaterial({ map, roughness: 0.6, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.25 });
    signs.set(key, made);
  }
  return made;
}

let look: THREE.MeshStandardMaterial | null = null;
export const goodsLook = () => (look ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }));

export class Front {
  readonly group = new THREE.Group();
  /** The two pieces that the driver picks up, or puts down. */
  readonly pieces: THREE.Mesh[];
  kind: FrontKind = "shop";
  woman = false;
  color = 0xffffff;
  private readonly body = new THREE.Mesh(undefined, goodsLook());
  private readonly sign = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.5));

  constructor(scene: THREE.Object3D) {
    this.body.castShadow = this.body.receiveShadow = true;
    this.pieces = PIECE_AT.map((x) => {
      const piece = new THREE.Mesh(undefined, goodsLook());
      piece.position.set(x, COUNTER, 0.05);
      piece.castShadow = true;
      return piece;
    });
    this.group.add(this.body, this.sign, ...this.pieces);
    this.group.visible = false;
    scene.add(this.group);
  }

  /** `x, z` is the middle of the front, and `yaw` turns it to the road. */
  set(kind: FrontKind, good: string, title: string, color: number, woman: boolean, at: { x: number; z: number; yaw: number }, stocked: boolean) {
    this.kind = kind;
    this.woman = woman;
    this.color = color;
    this.body.geometry = frontShape(kind, good, color);
    this.sign.material = signMaterial(title, kind === "door" ? "#3a2a1c" : kind === "kitchen" ? "#8a1f14" : kind === "bazaar" ? "#4a1236" : "#123f5a");
    if (kind === "door") this.sign.scale.set(0.5, 0.62, 1);
    else this.sign.scale.setScalar(kind === "bazaar" ? 1.7 : 1);
    this.sign.position.set(0, kind === "door" ? 2.72 : kind === "bazaar" ? 3.5 : 2.95, kind === "door" ? -0.32 : 0.3);
    this.pieces.forEach((piece, i) => {
      piece.geometry = goodShape(good, color);
      piece.visible = stocked && kind !== "door" && (kind === "shop" || i === 0);
    });
    this.group.position.set(at.x, 0.1, at.z);
    this.group.rotation.y = at.yaw;
    this.group.visible = true;
    this.group.updateMatrixWorld(true);
  }

  /** A point given in the front's own axes. */
  point(x: number, z: number, out = new THREE.Vector3()) {
    return this.group.localToWorld(out.set(x, 0, z));
  }

  /** Where its person waits. */
  staff() {
    return this.kind === "door" ? this.point(0, 0.35) : this.point(this.kind === "shop" ? 1.75 : this.kind === "bazaar" ? -1.7 : 0.9, this.kind === "bazaar" ? 1.1 : 0.62);
  }
}

const aimWorld = new THREE.Vector3();
const aimFrom = new THREE.Vector3();
const turnBack = new THREE.Quaternion();

/** Points a bone at a direction, whatever pose the animation left it in. */
function aim(bone: THREE.Object3D, mesh: THREE.Object3D, x: number, y: number, z: number) {
  const child = bone.children.find((node) => node instanceof THREE.Bone);
  if (!child || !bone.parent) return;
  aimWorld.set(x, y, z).normalize().applyQuaternion(mesh.getWorldQuaternion(turnBack));
  bone.parent.updateWorldMatrix(true, false);
  aimWorld.applyQuaternion(bone.parent.getWorldQuaternion(turnBack).invert());
  bone.quaternion.setFromUnitVectors(aimFrom.copy(child.position).normalize(), aimWorld);
}

/** A person on foot who follows a plan and can carry something in front of the chest. */
export class Porter {
  readonly mesh: THREE.Object3D;
  private readonly actor;
  private readonly shirt;
  private readonly arms: Array<{ upper: THREE.Object3D; lower: THREE.Object3D; side: number }> = [];
  private readonly held = new THREE.Mesh(undefined, goodsLook());
  private steps: Step[] = [];
  private at = 0;
  private waited = 0;
  private act: (what: "take" | "put" | "free") => void = () => {};

  constructor(file: CharacterFile, scene: THREE.Object3D) {
    const { actor, shirt } = newPerson(file);
    this.actor = actor;
    this.shirt = shirt;
    this.mesh = actor.mesh;
    for (const [name, side] of [["L", 1], ["R", -1]] as const) {
      const upper = this.mesh.getObjectByName(`UpperArm${name}`);
      const lower = this.mesh.getObjectByName(`LowerArm${name}`);
      if (upper && lower) this.arms.push({ upper, lower, side });
    }
    this.held.castShadow = true;
    this.held.position.set(0, 0.86, 0.42);
    this.held.visible = false;
    this.mesh.add(this.held);
    this.mesh.visible = false;
    scene.add(this.mesh);
  }

  get busy() {
    return this.at < this.steps.length;
  }

  start(from: { x: number; z: number }, shirt: number, good: THREE.BufferGeometry, steps: Step[], act: (what: "take" | "put" | "free") => void) {
    this.steps = steps;
    this.at = 0;
    this.waited = 0;
    this.act = act;
    this.shirt?.color.setHex(shirt);
    this.held.geometry = good;
    this.mesh.position.set(from.x, 0.05, from.z);
    this.mesh.visible = true;
    this.actor.play("idle", 0);
  }

  stop() {
    this.steps = [];
    this.at = 0;
    this.mesh.visible = false;
  }

  update(dt: number, faceTo: { x: number; z: number }) {
    if (!this.busy) return;
    let left = dt;
    while (left > 1e-6 && this.busy) {
      const step = this.steps[this.at]!;
      if (step.to) {
        const dx = step.to.x - this.mesh.position.x;
        const dz = step.to.z - this.mesh.position.z;
        const gap = Math.hypot(dx, dz);
        const reach = WALK_SPEED * left;
        if (gap > 0.02) this.mesh.rotation.y = Math.atan2(dx, dz);
        this.actor.play("walk", 0.15);
        this.actor.pace(2.2);
        if (reach < gap) {
          this.mesh.position.x += (dx / gap) * reach;
          this.mesh.position.z += (dz / gap) * reach;
          break;
        }
        this.mesh.position.x = step.to.x;
        this.mesh.position.z = step.to.z;
        left -= gap / WALK_SPEED;
      } else {
        const need = (step.wait ?? 0) - this.waited;
        this.actor.play(step.wave ? "wave" : "idle", 0.15);
        if (left < need) {
          this.waited += left;
          break;
        }
        left -= need;
      }
      this.waited = 0;
      this.at += 1;
      if (step.then) this.act(step.then);
    }
    const now = this.steps[Math.min(this.at, this.steps.length - 1)];
    if (now && !now.to) this.mesh.rotation.y = Math.atan2(faceTo.x - this.mesh.position.x, faceTo.z - this.mesh.position.z);
    this.held.visible = !!now?.hold;
    this.actor.update(dt);
    if (now?.hold)
      for (const { upper, lower, side } of this.arms) {
        this.mesh.updateWorldMatrix(true, false);
        aim(upper, this.mesh, side * 0.18, -0.85, 0.55);
        aim(lower, this.mesh, -side * 0.12, 0.05, 1);
      }
    if (!this.busy) this.mesh.visible = false;
  }

  dispose() {
    this.actor.dispose();
    this.shirt?.dispose();
  }
}

export function disposeDelivery() {
  for (const made of shapes.values()) made.dispose();
  shapes.clear();
  for (const made of signs.values()) {
    made.map?.dispose();
    made.dispose();
  }
  signs.clear();
  look?.dispose();
  look = null;
}
