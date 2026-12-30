import * as THREE from "three";
import { SEATS } from "./bus.ts";

type Paint = (color: number, rough?: number, metal?: number) => THREE.Material;
type V = [number, number, number];

export const BUS_SIZE = { long: 2.45, wide: 0.86 } as const;
/** Where people step in, on the right side. */
export const DOOR: V = [0.95, 0.42, -0.55];

const FLOOR = 0.52;
const ROOF = 1.98;

/** Five rows with the aisle in the middle. Seat 0 is next to the door. */
export function seatSpot(seat: number): V {
  const row = Math.floor(seat / 2);
  return [seat % 2 ? -0.5 : 0.5, FLOOR + 0.3, 0.05 + row * 0.48];
}

/** An Egyptian minibus with open windows, ten seats and two sliding door leaves. Front is -z. */
export function buildBusModel(gloss: THREE.Material, glass: THREE.Material, paint: Paint) {
  const body = new THREE.Group();
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, at: V, turn?: V, into: THREE.Object3D = body) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...at);
    if (turn) mesh.rotation.set(...turn);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    into.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number, material: THREE.Material, at: V, turn?: V, into?: THREE.Object3D) => add(new THREE.BoxGeometry(w, h, d), material, at, turn, into);
  const white = paint(0xf3f0e8, 0.42, 0.08);
  const black = paint(0x1a1b1e, 0.6, 0.1);
  const chrome = paint(0xcfd3d8, 0.25, 0.8);
  const seatMat = paint(0x7a2431, 0.75);
  const rail = paint(0xf2c14e, 0.35, 0.3);
  const lamp = paint(0xfff3cf, 0.2);
  const amber = paint(0xff9a1f, 0.4);

  // Floor, lower skirt in the body paint, and a white band above it.
  box(1.6, 0.08, 4.7, black, [0, FLOOR - 0.04, 0]);
  const [doorFront, doorBack] = [-0.95, -0.15];
  for (const x of [-0.83, 0.83]) {
    const spans: Array<[number, number]> = x > 0 ? [[-2.3, doorFront], [doorBack, 2.35]] : [[-2.3, 2.35]];
    for (const [from, to] of spans) {
      box(0.06, 0.5, to - from, gloss, [x, FLOOR + 0.1, (from + to) / 2]);
      box(0.065, 0.16, to - from, white, [x, FLOOR + 0.42, (from + to) / 2]);
    }
    box(0.06, 0.2, 4.65, gloss, [x, ROOF - 0.09, 0.02]);
    box(0.075, 0.035, 4.65, chrome, [x, FLOOR + 0.5, 0.02]);
    for (const z of [-1.55, -0.95, -0.15, 0.48, 1.1, 1.72, 2.3]) box(0.06, 1.0, 0.07, white, [x, FLOOR + 0.92, z]);
  }
  // Rounded roof, front and back.
  const roof = add(new THREE.CylinderGeometry(0.87, 0.87, 4.72, 18, 1, false, -Math.PI / 2, Math.PI), white, [0, ROOF, 0.02], [-Math.PI / 2, 0, 0]);
  roof.scale.set(1, 1, 0.2);
  box(1.66, 0.62, 0.1, gloss, [0, FLOOR + 0.12, -2.36], [0.06, 0, 0]);
  box(1.66, 0.6, 0.1, gloss, [0, FLOOR + 0.12, 2.36]);
  box(1.66, 0.22, 0.1, white, [0, ROOF - 0.08, -2.26]);
  box(1.66, 0.3, 0.1, gloss, [0, ROOF - 0.12, 2.36]);
  add(new THREE.PlaneGeometry(1.5, 0.74), glass, [0, FLOOR + 0.79, 2.37]);
  box(0.05, 0.8, 0.06, white, [0, FLOOR + 0.8, 2.36]);
  for (const x of [-0.8, 0.8]) {
    box(0.08, 1.0, 0.08, white, [x, FLOOR + 0.92, -2.31], [0.1, 0, 0]);
    box(0.08, 1.0, 0.08, white, [x, FLOOR + 0.92, 2.36]);
  }
  add(new THREE.PlaneGeometry(1.54, 0.86), glass, [0, FLOOR + 0.86, -2.33], [0.1, Math.PI, 0]);
  // Grille, lamps, bumpers and mirrors.
  box(0.8, 0.16, 0.04, black, [0, FLOOR + 0.12, -2.43]);
  for (let i = -1; i <= 1; i++) box(0.76, 0.018, 0.05, chrome, [0, FLOOR + 0.12 + i * 0.05, -2.435]);
  for (const x of [-0.6, 0.6]) {
    add(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 14), chrome, [x, FLOOR + 0.12, -2.42], [Math.PI / 2, 0, 0]);
    add(new THREE.CylinderGeometry(0.105, 0.105, 0.07, 14), lamp, [x, FLOOR + 0.12, -2.425], [Math.PI / 2, 0, 0]);
    box(0.12, 0.06, 0.05, amber, [x, FLOOR - 0.06, -2.43]);
    box(0.05, 0.05, 0.25, black, [x * 1.5, FLOOR + 1.02, -2.4]);
    box(0.05, 0.26, 0.14, black, [x * 1.58, FLOOR + 0.94, -2.5]);
  }
  for (const z of [-2.44, 2.44]) box(1.7, 0.13, 0.12, chrome, [0, FLOOR - 0.2, z]);
  // Roof rack, the way every line in the country has one.
  for (const x of [-0.55, 0.55]) box(0.03, 0.03, 2.6, chrome, [x, ROOF + 0.3, 0.7]);
  for (const z of [-0.6, 0.05, 0.7, 1.35, 2]) box(1.13, 0.03, 0.03, chrome, [0, ROOF + 0.3, z]);
  for (const x of [-0.55, 0.55]) for (const z of [-0.6, 0.7, 2]) box(0.03, 0.18, 0.03, chrome, [x, ROOF + 0.21, z]);
  // Seats, two by two, and a hand rail over the aisle.
  for (let seat = 0; seat < SEATS; seat++) {
    const [x, , z] = seatSpot(seat);
    box(0.5, 0.09, 0.36, seatMat, [x, FLOOR + 0.26, z]);
    box(0.5, 0.42, 0.07, seatMat, [x, FLOOR + 0.48, z + 0.2], [0.1, 0, 0]);
    box(0.06, 0.22, 0.06, chrome, [x, FLOOR + 0.11, z]);
  }
  box(0.46, 0.09, 0.4, seatMat, [-0.42, FLOOR + 0.26, -1.42]);
  box(0.46, 0.5, 0.08, seatMat, [-0.42, FLOOR + 0.52, -1.2], [0.1, 0, 0]);
  box(1.5, 0.34, 0.3, black, [0, FLOOR + 0.3, -2.12]);
  add(new THREE.TorusGeometry(0.19, 0.022, 6, 16), black, [-0.42, FLOOR + 0.6, -1.88], [0.9, 0, 0]);
  for (const x of [-0.16, 0.16]) box(0.025, 0.025, 3.2, rail, [x, ROOF - 0.12, 0.7]);
  box(0.03, 1.3, 0.03, rail, [0.72, FLOOR + 0.68, -0.2]);

  const doors = ([
    [doorFront + 0.2, -1],
    [doorBack - 0.2, 1],
  ] as const).map(([z, way]) => {
    const leaf = new THREE.Group();
    box(0.05, 0.62, 0.39, gloss, [0, 0.31, 0], undefined, leaf);
    box(0.05, 0.1, 0.39, gloss, [0, 1.35, 0], undefined, leaf);
    for (const edge of [-0.175, 0.175]) box(0.05, 0.7, 0.04, white, [0, 0.96, edge], undefined, leaf);
    leaf.position.set(0.86, FLOOR - 0.12, z);
    return { leaf, shut: z, way };
  });

  const wheels = [
    [-0.72, -1.55],
    [0.72, -1.55],
    [-0.72, 1.5],
    [0.72, 1.5],
  ].map(([x, z]) => {
    const pivot = new THREE.Group();
    pivot.position.set(x!, 0.36, z!);
    const round = (radius: number, width: number, sides: number, material: THREE.Material) => add(new THREE.CylinderGeometry(radius, radius, width, sides).rotateZ(Math.PI / 2), material, [0, 0, 0], undefined, pivot);
    round(0.36, 0.24, 18, black);
    round(0.21, 0.255, 14, chrome);
    round(0.07, 0.28, 8, black);
    for (let i = 0; i < 5; i++) {
      const turn = (i / 5) * Math.PI * 2;
      add(new THREE.CylinderGeometry(0.022, 0.022, 0.272, 5).rotateZ(Math.PI / 2), black, [0, Math.cos(turn) * 0.13, Math.sin(turn) * 0.13], undefined, pivot);
    }
    return { pivot, radius: 0.36 };
  });
  return { body, doors, wheels };
}

/** Simple people drawn together: `spots` says where, colors say where they are going. */
export function makePeople(max: number, scale = 1, standing = false) {
  const lift = standing ? 0.4 * scale : 0;
  const torso = new THREE.CapsuleGeometry(0.17 * scale, 0.34 * scale, 3, 8);
  torso.translate(0, 0.36 * scale + lift, 0);
  const head = new THREE.SphereGeometry(0.135 * scale, 10, 8);
  head.translate(0, 0.86 * scale + lift, 0);
  const hair = new THREE.SphereGeometry(0.142 * scale, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.52);
  hair.translate(0, 0.875 * scale + lift, 0.012 * scale);
  const shirt = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xd9a27c, roughness: 0.6 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1c130d, roughness: 0.85 });
  const group = new THREE.Group();
  const meshes: THREE.InstancedMesh[] = [new THREE.InstancedMesh(torso, shirt, max), new THREE.InstancedMesh(head, skin, max), new THREE.InstancedMesh(hair, dark, max)];
  if (standing) {
    const legs = new THREE.BoxGeometry(0.24 * scale, 0.46 * scale, 0.16 * scale);
    legs.translate(0, 0.23 * scale, 0);
    meshes.push(new THREE.InstancedMesh(legs, new THREE.MeshStandardMaterial({ color: 0x2b3444, roughness: 0.8 }), max));
  }
  const color = new THREE.Color(0xffffff);
  for (const mesh of meshes) {
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.castShadow = true;
    group.add(mesh);
  }
  meshes[0]!.setColorAt(0, color);
  const matrix = new THREE.Matrix4();
  const turn = new THREE.Euler();
  const quat = new THREE.Quaternion();
  const at = new THREE.Vector3();
  const one = new THREE.Vector3(1, 1, 1);
  return {
    group,
    draw(people: Array<{ x: number; y: number; z: number; yaw: number; tiltX: number; tiltZ: number; color: number }>) {
      const count = Math.min(max, people.length);
      for (let i = 0; i < count; i++) {
        const person = people[i]!;
        matrix.compose(at.set(person.x, person.y, person.z), quat.setFromEuler(turn.set(person.tiltX, person.yaw, person.tiltZ, "YXZ")), one);
        for (const mesh of meshes) mesh.setMatrixAt(i, matrix);
        meshes[0]!.setColorAt(i, color.setHex(person.color));
      }
      for (const mesh of meshes) {
        mesh.count = count;
        mesh.instanceMatrix.needsUpdate = true;
      }
      const tint = meshes[0]!.instanceColor;
      if (tint) tint.needsUpdate = true;
    },
    dispose() {
      for (const mesh of meshes) {
        mesh.geometry.dispose();
        (mesh.material as THREE.Material).dispose();
        mesh.dispose();
      }
    },
  };
}
