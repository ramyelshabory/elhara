import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/** Where the road meets the Pyramids gate, as a share of the whole lap. */
export const GATE_SHARE = 0.413;
/** Shorter than this is not worth a taxi, and longer than this is not worth the wait. */
const NEAR = 180;
const FAR = 820;

/** How far it is from here to the gate, driving forward. Null when it is too close or too far. */
export function gateTrip(from: number, length: number) {
  const ahead = Math.round((((length * GATE_SHARE - from) % length) + length) % length);
  return ahead >= NEAR && ahead <= FAR ? ahead : null;
}

/** Sandy colors, a little different on every block. */
const grain = (i: number) => 0.9 + (((i * 7919) % 17) / 17) * 0.16;

export function painted(shape: THREE.BufferGeometry, hex: number, shade = 1) {
  const flat = shape.index ? shape.toNonIndexed() : shape;
  flat.deleteAttribute("uv");
  const color = new THREE.Color(hex).multiplyScalar(shade);
  const count = flat.attributes.position!.count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) colors.set([color.r, color.g, color.b], i * 3);
  flat.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return flat;
}

export function block(w: number, h: number, d: number, x: number, y: number, z: number, hex: number, shade = 1, tilt = 0) {
  const shape = new THREE.BoxGeometry(w, h, d);
  if (tilt) shape.rotateX(tilt);
  shape.translate(x, y, z);
  return painted(shape, hex, shade);
}

export function ball(r: number, x: number, y: number, z: number, hex: number, sx = 1, sy = 1, sz = 1) {
  const shape = new THREE.SphereGeometry(r, 10, 7);
  shape.scale(sx, sy, sz);
  shape.translate(x, y, z);
  return painted(shape, hex);
}

/** Courses of stone, each a little smaller than the one below. `cased` keeps the smooth shell near the top. */
function pyramid(x: number, z: number, base: number, high: number, courses: number, cased = false) {
  const parts: THREE.BufferGeometry[] = [];
  const step = high / courses;
  const bare = cased ? Math.round(courses * 0.76) : courses;
  for (let i = 0; i < bare; i++) {
    const wide = base * (1 - i / courses);
    parts.push(block(wide, step * 1.02, wide, x, step * (i + 0.5), z, 0xd9b77c, grain(i + base)));
  }
  if (cased) {
    const left = 1 - bare / courses;
    const cap = new THREE.ConeGeometry((base * left * 1.05) / Math.SQRT2, high * left, 4);
    cap.rotateY(Math.PI / 4);
    cap.translate(x, step * bare + (high * left) / 2, z);
    parts.push(painted(cap, 0xeadbb8));
  }
  return parts;
}

/** Lies facing the road: paws first, then the chest, the striped cloth and the calm face. */
function sphinx() {
  const stone = 0xd2aa6c;
  const parts = [
    block(13, 1, 30, 0, 0.5, -3, 0xc79f62),
    block(5.6, 4.6, 17, 0, 3.3, -6.5, stone),
    block(6.6, 5.4, 6, 0, 3.6, -12.5, stone, 0.96),
    block(5.2, 6.2, 4.4, 0, 4.6, 1.6, stone, 1.03),
    ...[-1, 1].flatMap((side) => [block(1.7, 1.7, 11, side * 2, 1.85, 6.5, stone, 1.05), block(2.2, 2.4, 6, side * 3.4, 2.1, -12, stone, 0.93), ball(1, side * 2, 1.9, 12, stone, 0.9, 0.85, 0.8)]),
    block(2.4, 2, 2.4, 0, 8, 1.9, stone),
    // The cloth of the head: a wide back, and a flap on each side.
    block(5.2, 4.4, 2.6, 0, 10.4, 0.9, 0xc99a55),
    block(4.2, 0.9, 3.4, 0, 12.9, 1.4, 0xc99a55),
    ...[-1, 1].map((side) => block(1.25, 4.4, 1.6, side * 2.15, 8.6, 2.3, 0xbf8f4c)),
    ...[0, 1, 2, 3].flatMap((k) => [-1, 1].map((side) => block(1.3, 0.22, 1.66, side * 2.15, 7 + k * 0.95, 2.32, 0x8f6a38))),
    ball(1.75, 0, 10.6, 2.6, stone, 1, 1.2, 0.9),
    ...[-1, 1].flatMap((side) => [block(0.62, 0.24, 0.16, side * 0.66, 11, 4.12, 0x5f4526), block(0.8, 0.14, 0.2, side * 0.66, 11.36, 4.08, 0x9a7341)]),
    block(1, 0.16, 0.2, 0, 9.5, 3.98, 0x8a6436),
    block(0.5, 0.5, 0.2, 0, 10.3, 4.2, 0xbd9355),
  ];
  return parts;
}

function camel(x: number, z: number, yaw: number, cloth: number) {
  const fur = 0xc08a4e;
  const parts = [
    ball(0.62, 0, 1.75, 0, fur, 0.8, 0.8, 1.6),
    ball(0.42, 0, 2.3, 0.05, fur, 0.8, 1, 1),
    block(0.95, 0.12, 0.95, 0, 2.16, 0.05, cloth),
    block(1.02, 0.6, 0.7, 0, 1.86, 0.05, cloth, 0.92),
    block(0.2, 1.2, 0.24, 0, 2.2, 1.12, fur, 1, 0.5),
    block(0.22, 0.24, 0.62, 0, 2.82, 1.55, fur),
    block(0.24, 0.08, 0.3, 0, 2.72, 1.72, cloth),
    block(0.06, 0.7, 0.06, 0, 1.6, -1.02, fur, 0.8),
    ...[-0.28, 0.28].flatMap((side) => [-0.62, 0.62].map((end) => block(0.15, 1.4, 0.15, side, 0.7, end, fur, 0.92))),
  ];
  for (const part of parts) {
    part.rotateY(yaw);
    part.translate(x, 0, z);
  }
  return parts;
}

export type Giza = { group: THREE.Group; owned: Array<{ dispose(): void }> };

/** The plateau at the end of the street. `gate` is a point on the road and `yaw` turns the plateau away from it. */
export function buildGiza(gate: { x: number; z: number }, yaw: number, half: number): Giza {
  const group = new THREE.Group();
  group.position.set(gate.x, 0, gate.z);
  group.rotation.y = yaw;
  // Desert air: things this big are seen from much further away than houses are.
  const far = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
  far.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace("#include <fog_vertex>", "#ifdef USE_FOG\n vFogDepth = - mvPosition.z * 0.13;\n#endif");
  };
  const near = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
  const add = (parts: THREE.BufferGeometry[], material: THREE.Material, shadow: boolean) => {
    const shape = mergeGeometries(parts);
    for (const part of parts) part.dispose();
    const mesh = new THREE.Mesh(shape, material);
    mesh.castShadow = shadow;
    mesh.receiveShadow = shadow;
    group.add(mesh);
  };
  // Local axes: the road is at z = 0, and the desert goes to minus z.
  const edge = -(half + 3.2);
  add(
    [
      ...pyramid(-46, edge - 118, 118, 75, 34),
      ...pyramid(74, edge - 168, 110, 73, 32, true),
      ...pyramid(156, edge - 190, 56, 34, 20),
      ...[0, 1, 2].flatMap((i) => pyramid(172 + i * 24, edge - 150, 17, 10, 8)),
      block(640, 0.1, 380, 40, 0.01, edge - 190, 0xe0bd80),
      ...[[-150, 210, 70], [30, 290, 110], [230, 250, 90]].map(([x, z, r]) => ball(r!, x!, -4, edge - z!, 0xd8b06f, 1.6, 0.16, 1)),
    ],
    far,
    false,
  );
  const statue = sphinx();
  for (const part of statue) part.translate(15, 0, edge - 22);
  const wall: THREE.BufferGeometry[] = [];
  for (const side of [-1, 1]) {
    for (let k = 0; k < 7; k++) wall.push(block(4.9, 1, 0.5, side * (7.6 + k * 5), 0.5, edge - 1.2, 0xe3cc9a, grain(k + side)));
    // Temple towers, wider at the foot.
    for (let k = 0; k < 6; k++) wall.push(block(3 - k * 0.14, 1.05, 2.4 - k * 0.12, side * 5.4, 0.52 + k * 1.04, edge - 1.2, 0xe6cd98, grain(k * 3 + side)));
    wall.push(block(2.7, 0.4, 2.2, side * 5.4, 6.4, edge - 1.2, 0xc98f4a));
    // Ticket windows.
    wall.push(block(2.6, 2.4, 1.8, side * 10.4, 1.2, edge - 3.4, 0xf0e2c0), block(3, 0.2, 2.4, side * 10.4, 2.5, edge - 3.3, 0x2f6f9a), block(1.4, 0.8, 0.06, side * 10.4, 1.5, edge - 2.47, 0x34444c));
  }
  wall.push(block(13.4, 0.7, 1.6, 0, 5.2, edge - 1.2, 0xe6cd98));
  add(
    [
      ...statue,
      ...wall,
      ...camel(-7, edge - 7, 0.6, 0xc8402f),
      ...camel(-11.5, edge - 9, -0.3, 0x2a6aa3),
      ...camel(-16, edge - 6.5, 1.1, 0xe0a81c),
      ...camel(31, edge - 8, -1, 0x7a4a9a),
    ],
    near,
    true,
  );
  return { group, owned: [far, near] };
}
