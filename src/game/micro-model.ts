import * as THREE from "three";
import { MICRO_SEATS } from "./micro.ts";

type Paint = (color: number, rough?: number, metal?: number) => THREE.Material;
type V = [number, number, number];

/** Where people step in, and where the caller hangs on. Front is -z, the door is on the right. */
export const MICRO_DOOR: V = [0.97, 0.4, -0.62];
export const CALLER_SPOT: V = [0.86, 0.36, -0.2];
const FLOOR = 0.46;
/** Top of the walls. The roof rises a little more in the middle. */
const EAVE = 1.8;
const BELT = 1.02;
const HEAD = 1.64;
const TAIL = 2.24;
const DOOR = [-1.02, -0.2] as const;

/** Where the lamp that brightens with the brake sits, on each side of the tail. */
export const MICRO_TAIL: V = [0.68, 0.87, TAIL + 0.02];

/** Four rows of three. */
export function microSeat(seat: number): V {
  return [((seat % 3) - 1) * 0.47, FLOOR + 0.3, -0.42 + Math.floor(seat / 3) * 0.6];
}

const along = (stops: ReadonlyArray<readonly [number, number]>, at: number) => {
  if (at <= stops[0]![0]) return stops[0]![1];
  for (let i = 1; i < stops.length; i++) {
    const [a, from] = stops[i - 1]!;
    const [b, to] = stops[i]!;
    if (at <= b) return from + ((to - from) * (at - a)) / (b - a);
  }
  return stops[stops.length - 1]![1];
};
/** Half of the width at each height: a soft belly, and walls that lean in over the windows. */
export const wideAt = (y: number) => along([[0.24, 0.79], [0.42, 0.835], [0.75, 0.85], [BELT, 0.84], [HEAD, 0.765], [EAVE, 0.7]], y);
/** The face from the side: a short rounded nose, and a long glass that leans back. */
export const faceAt = (y: number) => along([[0.24, -2.16], [0.34, -2.24], [0.62, -2.25], [0.8, -2.2], [0.92, -2.08], [BELT, -1.86], [HEAD, -1.33], [EAVE, -1.12]], y);
/** How far the corners of the face are behind its middle. */
const CORNER = 0.17;

/** An Egyptian line microbus of today, of no maker: a high roof, a dark band of windows, a bar of light across the nose and one sliding door. */
export function buildMicroModel(gloss: THREE.Material, band: THREE.Material, glass: THREE.Material, paint: Paint) {
  const body = new THREE.Group();
  const put = (mesh: THREE.Mesh, into: THREE.Object3D) => {
    mesh.castShadow = mesh.receiveShadow = true;
    into.add(mesh);
    return mesh;
  };
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, at: V, turn?: V, into: THREE.Object3D = body) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...at);
    if (turn) mesh.rotation.set(...turn);
    return put(mesh, into);
  };
  const box = (w: number, h: number, d: number, material: THREE.Material, at: V, turn?: V, into?: THREE.Object3D) => add(new THREE.BoxGeometry(w, h, d), material, at, turn, into);
  /** A curved sheet through rows of points. `flip` turns its outside the other way. */
  const sheet = (rows: V[][], material: THREE.Material, flip = false, into: THREE.Object3D = body) => {
    const wide = rows[0]!.length;
    const order: number[] = [];
    for (let r = 0; r < rows.length - 1; r++) for (let c = 0; c < wide - 1; c++) {
      const a = r * wide + c;
      const [b, d, e] = [a + 1, a + wide, a + wide + 1];
      if (flip) order.push(a, d, b, b, d, e);
      else order.push(a, b, d, b, e, d);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(rows.flat(2), 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(rows.length * wide * 2), 2));
    geometry.setIndex(order);
    geometry.computeVertexNormals();
    return put(new THREE.Mesh(geometry, material), into);
  };
  const steps = (from: number, to: number, count: number) => Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);

  const black = paint(0x17181b, 0.55, 0.15);
  const shine = paint(0x0d0e11, 0.16, 0.35);
  const chrome = paint(0xcfd3d8, 0.25, 0.8);
  const lining = paint(0x8f959b, 0.9);
  const seatMat = paint(0x2f3a4a, 0.85);
  const trim = paint(0xc8452f, 0.8);
  const lamp = paint(0xffffff, 0.12);
  const amber = paint(0xff9a1f, 0.4);
  const red = paint(0xc01f1a, 0.3);

  // The walls. Near the tail they turn in a little, so the corner is round.
  const turnIn = (z: number) => (z > TAIL - 0.16 ? 0.09 * ((z - TAIL + 0.16) / 0.16) ** 2 : 0);
  const wall = (side: number, low: number, high: number, from: number | null, end: number | null, material: THREE.Material, out = 0, into: THREE.Object3D = body, shift: V = [0, 0, 0], inside = false) => {
    const rows = steps(low, high, Math.max(1, Math.round((high - low) / 0.1))).map((y) => {
      const start = from ?? faceAt(y) + CORNER;
      // With no end it is the slanted pillar beside the windscreen.
      const to = end ?? start + 0.07;
      const cells = [...steps(start, Math.min(to, TAIL - 0.16), 5), ...(to > TAIL - 0.16 ? [TAIL - 0.1, TAIL - 0.05, TAIL] : [])];
      return cells.map((z): V => [side * (wideAt(y) + out - turnIn(z)) - shift[0], y - shift[1], z - shift[2]]);
    });
    if (rows.every((row) => row.length === rows[0]!.length)) sheet(rows, material, side > 0 !== inside, into);
  };
  for (const side of [-1, 1]) {
    const spans: Array<[number | null, number]> = side > 0 ? [[null, DOOR[0]], [DOOR[1], TAIL]] : [[null, TAIL]];
    for (const [from, to] of spans) {
      wall(side, 0.24, BELT, from, to, gloss);
      wall(side, 0.34, BELT, from, to, lining, -0.03, body, [0, 0, 0], true);
      wall(side, 0.6, 0.7, from, to, band, 0.004);
      wall(side, 0.24, 0.33, from, to, black, 0.006);
    }
    wall(side, HEAD, EAVE, null, TAIL, gloss);
    // Glass between dark posts, all in one band.
    const posts: Array<[number | null, number]> = [[DOOR[0] - 0.07, DOOR[0]], [DOOR[1], DOOR[1] + 0.07], [0.56, 0.63], [1.36, 1.43], [2.02, TAIL]];
    for (const [from, to] of posts) {
      wall(side, BELT, HEAD, from, to, shine, 0.002);
      wall(side, BELT, HEAD, from, to, lining, -0.02, body, [0, 0, 0], true);
    }
    const panes: Array<[number | null, number]> = [[null, DOOR[0] - 0.07], [DOOR[1] + 0.07, 0.56], [0.63, 1.36], [1.43, 2.02]];
    if (side < 0) panes.push([DOOR[0], DOOR[1]]);
    for (const [from, to] of panes) wall(side, BELT, HEAD, from, to, glass);
    wall(side, BELT, HEAD, null, null, shine, 0.004);
    for (const y of [BELT, HEAD - 0.025]) for (const [from, to] of side < 0 ? [[null, TAIL] as const] : [[null, DOOR[0]] as const, [DOOR[1], TAIL] as const]) wall(side, y, y + 0.025, from, to, shine, 0.004);
    // A line for the front door, and its handle.
    wall(side, 0.34, BELT, -1.1, -1.09, black, 0.004);
    box(0.02, 0.03, 0.13, black, [side * (wideAt(0.9) + 0.012), 0.9, -1.2]);
    // Round arches over the wheels.
    for (const z of [-1.42, 1.42]) {
      const arch = add(new THREE.RingGeometry(0.33, 0.395, 22, 1, 0, Math.PI), black, [side * 0.858, 0.33, z], [0, (side * Math.PI) / 2, 0]);
      arch.castShadow = false;
      add(new THREE.CircleGeometry(0.345, 22), paint(0x08090a, 1), [side * 0.854, 0.33, z], [0, (side * Math.PI) / 2, 0]).castShadow = false;
    }
    // Mirrors on a thin arm, with a lamp in the back of each.
    box(0.16, 0.03, 0.05, black, [side * 0.9, 1.1, -1.66]);
    box(0.09, 0.25, 0.13, shine, [side * 1, 1.17, -1.7], [0, side * 0.15, 0]);
    box(0.06, 0.025, 0.02, amber, [side * 1, 1.17, -1.77]);
    // Two slim columns of light at the tail.
    wall(side, 0.72, 1.56, TAIL - 0.13, TAIL - 0.05, red, 0.008);
    wall(side, 0.72, 0.84, TAIL - 0.13, TAIL - 0.05, amber, 0.012);
  }

  // The face, from the bumper to the edge of the roof.
  const face = (low: number, high: number, reach: number, material: THREE.Material, out = 0, inside = false, from = -reach) => {
    const rows = steps(low, high, Math.max(1, Math.round((high - low) / 0.06))).map((y) =>
      steps(from, reach, 12).map((u): V => [u * wideAt(y), y, faceAt(y) + CORNER * Math.abs(u) ** 2.6 - out]),
    );
    sheet(rows, material, !inside);
  };
  face(0.24, 0.44, 1.008, black, 0.004);
  face(0.44, BELT - 0.04, 1, gloss);
  face(BELT - 0.04, BELT + 0.03, 1, shine, 0.004);
  face(BELT + 0.03, HEAD, 0.93, glass);
  for (const [from, to] of [[-1, -0.93], [0.93, 1]] as const) face(BELT + 0.03, HEAD, to, shine, 0.003, false, from);
  face(HEAD, EAVE, 1, gloss);
  // One bar of light from corner to corner, a round lamp under each end, and slots for air.
  face(0.72, 0.84, 0.985, shine, 0.008);
  face(0.76, 0.8, 0.96, lamp, 0.02);
  face(0.3, 0.52, 0.5, shine, 0.012);
  for (const y of [0.35, 0.41, 0.47]) face(y, y + 0.012, 0.47, chrome, 0.02);
  for (const side of [-1, 1]) {
    const x = side * 0.62;
    const z = faceAt(0.54) + CORNER * 0.74 ** 2.6;
    add(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 20), shine, [x, 0.55, z - 0.01], [Math.PI / 2, 0, side * 0.35]);
    add(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 20), lamp, [x, 0.55, z - 0.018], [Math.PI / 2, 0, side * 0.35]);
    box(0.11, 0.03, 0.03, amber, [x, 0.4, z - 0.005], [0, side * 0.35, 0]);
    // Wipers.
    box(0.5, 0.014, 0.014, black, [side * 0.28, BELT + 0.07, faceAt(BELT + 0.07) - 0.02], [0, 0, side * 0.06]);
  }

  // The roof, round from side to side and lower at both ends, with ribs, an air box and a light rack.
  const front = faceAt(EAVE);
  const rise = (x: number, z: number) => EAVE + 0.17 * (1 - Math.min(1, Math.abs(x) / wideAt(EAVE)) ** 2.4) * Math.min(1, (z - front) / 0.5) ** 0.6 * Math.min(1, Math.max(0, (TAIL - z) / 0.25)) ** 0.5;
  const roofRows = (drop: number) =>
    [0, 0.03, 0.08, 0.15, 0.3, 0.5, 0.7, 0.88, 0.95, 0.985, 1].map((t) =>
      steps(-1, 1, 14).map((u): V => {
        const z = front + CORNER * Math.abs(u) ** 2.6 * (1 - t) + (TAIL - front) * t;
        const x = u * (wideAt(EAVE) - turnIn(z));
        return [x, rise(x, Math.max(z, front + 0.0001)) - drop, z];
      }),
    );
  sheet(roofRows(0), gloss, true);
  sheet(roofRows(0.035), lining);
  for (const x of [-0.42, -0.21, 0, 0.21, 0.42]) box(0.035, 0.02, 2.2, gloss, [x, rise(x, 0.9) + 0.004, 0.85]);
  box(0.74, 0.1, 0.62, gloss, [0, 2, -0.32]);
  box(0.6, 0.02, 0.5, black, [0, 2.055, -0.32]);
  for (const x of [-0.57, 0.57]) {
    box(0.035, 0.035, 2.3, black, [x, 2, 0.95]);
    for (const z of [-0.1, 0.95, 2]) box(0.035, 0.12, 0.05, black, [x, 1.94, z]);
  }
  for (const z of [0.2, 0.95, 1.7]) box(1.14, 0.03, 0.06, black, [0, 2.01, z]);

  // The tail: one big door with its glass, a handle, a plate and a step.
  const tail = (low: number, high: number, reach: number, material: THREE.Material, out = 0, inside = false) => {
    const rows = steps(low, high, Math.max(1, Math.round((high - low) / 0.15))).map((y) => steps(-reach, reach, 8).map((u): V => [u * (wideAt(y) - 0.09), y, TAIL + 0.025 * (1 - u * u) + out]));
    sheet(rows, material, inside);
  };
  tail(0.24, BELT, 1, gloss);
  tail(0.34, BELT, 1, lining, -0.03, true);
  tail(0.24, 0.42, 1, black, 0.03);
  tail(0.6, 0.7, 1, band, 0.004);
  tail(BELT, HEAD, 1, shine, -0.004);
  tail(BELT + 0.05, HEAD - 0.05, 0.9, glass, 0.004);
  tail(HEAD, EAVE, 1, gloss);
  box(0.4, 0.13, 0.02, paint(0xf1f3f4, 0.5), [0, 0.53, TAIL + 0.035]);
  box(0.3, 0.035, 0.03, chrome, [0, 0.8, TAIL + 0.035]);
  box(0.5, 0.03, 0.03, red, [0, EAVE - 0.05, TAIL + 0.03]);

  // Inside: the floor, twelve seats with a red edge, the driver's place and the board in front of him.
  box(1.58, 0.08, 4.1, black, [0, FLOOR - 0.04, 0.1]);
  for (let seat = 0; seat < MICRO_SEATS; seat++) {
    const [x, , z] = microSeat(seat);
    box(0.44, 0.09, 0.36, seatMat, [x, FLOOR + 0.26, z]);
    box(0.44, 0.46, 0.07, seatMat, [x, FLOOR + 0.5, z + 0.2], [0.12, 0, 0]);
    box(0.44, 0.04, 0.075, trim, [x, FLOOR + 0.72, z + 0.225], [0.12, 0, 0]);
  }
  box(0.46, 0.09, 0.4, seatMat, [-0.4, FLOOR + 0.26, -1.16]);
  box(0.46, 0.5, 0.08, seatMat, [-0.4, FLOOR + 0.52, -0.94], [0.1, 0, 0]);
  box(1.44, 0.28, 0.3, black, [0, FLOOR + 0.42, -1.72]);
  add(new THREE.TorusGeometry(0.18, 0.022, 6, 16), black, [-0.4, FLOOR + 0.62, -1.5], [0.9, 0, 0]);
  // The step the caller stands on.
  box(0.2, 0.05, 0.8, black, [0.9, FLOOR - 0.14, -0.61]);

  // The sliding door has the same curve as the wall, and runs just outside it.
  const leaf = new THREE.Group();
  const hang: V = [0.83, FLOOR - 0.12, -0.61];
  wall(1, 0.3, BELT, DOOR[0], DOOR[1], gloss, 0.022, leaf, hang);
  wall(1, 0.3, BELT, DOOR[0], DOOR[1], lining, 0, leaf, hang, true);
  wall(1, 0.6, 0.7, DOOR[0], DOOR[1], band, 0.026, leaf, hang);
  wall(1, BELT, HEAD, DOOR[0], DOOR[0] + 0.05, shine, 0.022, leaf, hang);
  wall(1, BELT, HEAD, DOOR[1] - 0.05, DOOR[1], shine, 0.022, leaf, hang);
  wall(1, BELT, HEAD, DOOR[0] + 0.05, DOOR[1] - 0.05, glass, 0.022, leaf, hang);
  for (const y of [BELT, HEAD - 0.025]) wall(1, y, y + 0.025, DOOR[0], DOOR[1], shine, 0.026, leaf, hang);
  box(0.02, 0.03, 0.13, black, [wideAt(0.9) + 0.035 - hang[0], 0.9 - hang[1], -0.35], undefined, leaf);
  leaf.position.set(...hang);
  const doors = [{ leaf, shut: -0.61, way: 1, slide: 0.84 }];
  box(0.02, 0.025, 1.5, black, [wideAt(0.94) + 0.004, 0.96, 0.6]);

  const wheels = [
    [-0.755, -1.42],
    [0.755, -1.42],
    [-0.755, 1.42],
    [0.755, 1.42],
  ].map(([x, z]) => {
    const pivot = new THREE.Group();
    pivot.position.set(x!, 0.32, z!);
    const round = (radius: number, width: number, sides: number, material: THREE.Material) => add(new THREE.CylinderGeometry(radius, radius, width, sides).rotateZ(Math.PI / 2), material, [0, 0, 0], undefined, pivot);
    round(0.32, 0.22, 24, black);
    round(0.21, 0.226, 20, shine);
    round(0.055, 0.246, 10, chrome);
    for (let i = 0; i < 6; i++) {
      const turn = (i / 6) * Math.PI * 2;
      box(0.236, 0.15, 0.05, chrome, [0, Math.cos(turn) * 0.125, Math.sin(turn) * 0.125], [turn, 0, 0], pivot);
    }
    return { pivot, radius: 0.32 };
  });
  return { body, doors, wheels };
}
