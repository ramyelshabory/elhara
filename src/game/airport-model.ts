import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ball, block, painted } from "./giza.ts";

type Spot = { x: number; z: number; rx: number; rz: number; tx: number; tz: number; yaw: number };
const WHITE = 0xf2f3f1;
const TEAL = 0x0f7d84;
const GOLD = 0xe0a52c;
const STEEL = 0x8f979d;
/** The hall stands between the two sides of the loop, which run along z at x = 0 and at x = 150. */
const HALL = { from: -184, to: 52, near: 21, far: 129, eave: 7.6, top: 17 } as const;
const MIDDLE = (HALL.near + HALL.far) / 2;
/** Seconds between two take-offs. */
const FLIGHT = 34;

const pipe = (top: number, low: number, high: number, x: number, y: number, z: number, hex: number, sides = 12, shade = 1) => painted(new THREE.CylinderGeometry(top, low, high, sides).translate(x, y, z), hex, shade);

/** A jet of no real company, nose towards minus z. */
function jet() {
  const long = (r0: number, r1: number, deep: number, z: number, hex: number) => painted(new THREE.CylinderGeometry(r0, r1, deep, 14).rotateX(Math.PI / 2).translate(0, 3.6, z), hex);
  const wing = (points: Array<[number, number]>, thick: number, y: number, hex: number) => {
    const shape = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, z)));
    return painted(new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, y, 0), hex);
  };
  const parts = [
    long(1.9, 1.9, 21, 0, WHITE), ball(1.9, 0, 3.6, -10.5, WHITE, 1, 1, 1.9),
    long(1.9, 0.5, 8, 14.5, WHITE),
    block(3.84, 0.34, 21, 0, 3, 0, TEAL), block(2.5, 0.5, 0.9, 0, 4.5, -12.2, 0x1d2a33),
  ];
  for (let k = -10; k <= 10; k++) parts.push(block(3.85, 0.42, 0.42, 0, 4.15, k * 0.95, 0x24323c));
  for (const side of [-1, 1]) {
    parts.push(wing([[side * 1.6, -3.4], [side * 15, 4.6], [side * 15, 6.3], [side * 1.6, 2.6]], 0.34, 2.9, 0xd9dcdd));
    parts.push(wing([[side * 0.5, 13.6], [side * 5.6, 16.6], [side * 5.6, 17.8], [side * 0.5, 16.8]], 0.22, 4.5, 0xd9dcdd));
    parts.push(painted(new THREE.CylinderGeometry(0.95, 0.8, 3.6, 12).rotateX(Math.PI / 2).translate(side * 5.4, 1.75, -1), TEAL), painted(new THREE.CylinderGeometry(0.72, 0.72, 0.1, 12).rotateX(Math.PI / 2).translate(side * 5.4, 1.75, -2.82), 0x20262b));
    parts.push(block(0.5, 1.5, 0.7, side * 2, 0.8, 2.4, 0x23272b), block(0.3, 1.2, 0.3, side * 15, 3.4, 5.5, GOLD));
  }
  parts.push(block(0.4, 1.9, 0.6, 0, 0.9, -9.4, 0x23272b));
  const fin = new THREE.Shape([[11.6, 5.2], [16.2, 10.6], [18, 10.6], [17.4, 4.6]].map(([z, y]) => new THREE.Vector2(z, y)));
  parts.push(painted(new THREE.ExtrudeGeometry(fin, { depth: 0.34, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(0.17, 0, 0), GOLD));
  const shape = mergeGeometries(parts)!;
  for (const part of parts) part.dispose();
  return shape;
}

/** The terminal, the tower, the planes, and the arms of both gates. `gates` are in meters along the road. */
export function buildAirport(gates: readonly number[], half: number, at: (s: number) => Spot) {
  const group = new THREE.Group();
  const owned: Array<{ dispose: () => void }> = [];
  const keep = <T extends { dispose: () => void }>(item: T) => (owned.push(item), item);
  const look = keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 }));
  const glass = keep(new THREE.MeshStandardMaterial({ color: 0x5f93ab, roughness: 0.14, metalness: 0.55, emissive: 0xffdca6, emissiveIntensity: 0.05 }));
  const red = keep(new THREE.MeshBasicMaterial({ color: 0xff3b2e, fog: false }));
  const add = (parts: THREE.BufferGeometry[], material: THREE.Material = look) => {
    const shape = keep(mergeGeometries(parts)!);
    for (const part of parts) part.dispose();
    const mesh = new THREE.Mesh(shape, material);
    group.add(mesh);
    return mesh;
  };

  // --- The hall: glass on both sides under one long curved roof that reaches over the sidewalks.
  const deep = HALL.to - HALL.from;
  const mid = (HALL.to + HALL.from) / 2;
  const rise = (x: number) => HALL.eave + (HALL.top - HALL.eave) * Math.sin((Math.min(1, Math.max(0, (x - 11) / 128)) * Math.PI));
  const roof = new THREE.Shape();
  for (let k = 0; k <= 24; k++) roof[k ? "lineTo" : "moveTo"](11 + (k / 24) * 128, rise(11 + (k / 24) * 128) + 0.7);
  for (let k = 24; k >= 0; k--) roof.lineTo(11 + (k / 24) * 128, rise(11 + (k / 24) * 128));
  const hall: THREE.BufferGeometry[] = [painted(new THREE.ExtrudeGeometry(roof, { depth: deep + 8, bevelEnabled: false }).translate(0, 0, HALL.from - 4), WHITE)];
  const panes: THREE.BufferGeometry[] = [];
  const plain = (shape: THREE.BufferGeometry) => {
    const flat = shape.index ? shape.toNonIndexed() : shape;
    flat.deleteAttribute("uv");
    return flat;
  };
  for (const [x, side] of [[HALL.near, -1], [HALL.far, 1]] as const) {
    const high = rise(x);
    panes.push(plain(new THREE.BoxGeometry(0.3, high, deep).translate(x, high / 2, mid)));
    hall.push(block(0.5, 0.9, deep, x + side * 0.1, 0.45, mid, 0x5b6268), block(0.5, 0.35, deep, x + side * 0.12, 4.3, mid, WHITE));
    for (let z = HALL.from; z <= HALL.to; z += 5.9) hall.push(block(0.5, high, 0.2, x + side * 0.1, high / 2, z, WHITE));
    // Columns that lean out to carry the eave, and a door between every second pair.
    for (let z = HALL.from + 8, i = 0; z < HALL.to; z += 14.5, i++) {
      const lean = new THREE.CylinderGeometry(0.28, 0.4, 7.9, 10).rotateZ(side * -0.3).translate(x + side * 4.6, 3.9, z);
      hall.push(painted(lean, WHITE));
      if (i % 2) hall.push(block(0.7, 3.1, 4.6, x + side * 0.1, 1.55, z, 0x24323c), block(0.9, 0.5, 5.2, x + side * 0.2, 3.35, z, i % 4 === 1 ? TEAL : GOLD));
    }
  }
  for (const z of [HALL.from, HALL.to]) {
    const end = new THREE.Shape();
    end.moveTo(HALL.near, 0);
    for (let k = 0; k <= 16; k++) end.lineTo(HALL.near + (k / 16) * (HALL.far - HALL.near), rise(HALL.near + (k / 16) * (HALL.far - HALL.near)));
    end.lineTo(HALL.far, 0);
    panes.push(plain(new THREE.ExtrudeGeometry(end, { depth: 0.3, bevelEnabled: false }).translate(0, 0, z - 0.15)));
    for (let x = HALL.near; x <= HALL.far; x += 9) hall.push(block(0.25, rise(x), 0.6, x, rise(x) / 2, z, WHITE));
  }
  for (let z = HALL.from + 20; z < HALL.to; z += 30) hall.push(block(30, 0.8, 5, MIDDLE, HALL.top + 0.75, z, 0x7fa8ba));
  add(hall).receiveShadow = true;
  add(panes, glass);

  // --- The green ends of the loop: lawns, flowers, and an obelisk for the visitors.
  const green: THREE.BufferGeometry[] = [];
  for (const z of [-246, 160]) {
    green.push(painted(new THREE.CylinderGeometry(1, 1, 0.16, 40).scale(52, 1, z < 0 ? 42 : 84).translate(MIDDLE, 0.08, z), 0x5f9a4a));
    green.push(painted(new THREE.TorusGeometry(1, 0.05, 5, 40).rotateX(Math.PI / 2).scale(13, 4, 13).translate(MIDDLE, 0.25, z), 0xd8cdb4));
    for (let k = 0; k < 26; k++) green.push(ball(0.75, MIDDLE + Math.cos(k * 0.2417) * 11, 0.35, z + Math.sin(k * 0.2417) * 11, [0xd8347f, 0xf0c014, 0xe0431c][k % 3]!));
    green.push(block(5, 1.6, 5, MIDDLE, 0.9, z, 0xd8bb88), painted(new THREE.CylinderGeometry(0.95, 1.7, 17, 4, 1).rotateY(Math.PI / 4).translate(MIDDLE, 10.2, z), 0xcfa877), painted(new THREE.ConeGeometry(0.96, 1.7, 4).rotateY(Math.PI / 4).translate(MIDDLE, 19.5, z), GOLD));
  }
  add(green).receiveShadow = true;

  // --- The field on the left: concrete, the runway, the fence and the tower.
  const field: THREE.BufferGeometry[] = [block(118, 0.06, 430, -76, 0.03, -60, 0xa9abab), block(34, 0.06, 900, -178, 0.04, -60, 0x54585c), block(14, 0.05, 900, -149, 0.03, -60, 0x7c9a58)];
  for (let z = -480; z < 380; z += 26) field.push(block(0.9, 0.02, 13, -178, 0.09, z, 0xf4f4f0));
  for (const z of [30, -50, -130, -210]) field.push(block(64, 0.02, 0.4, -58, 0.08, z, GOLD));
  field.push(block(0.4, 0.02, 380, -92, 0.08, -60, GOLD));
  for (const y of [0.9, 1.7, 2.3]) field.push(block(0.06, 0.06, 420, -13.5, y, -60, STEEL));
  for (let z = -268; z <= 148; z += 4) field.push(block(0.09, 2.4, 0.09, -13.5, 1.2, z, STEEL));
  const [tx, tz] = [-46, 96];
  field.push(pipe(2.3, 3.3, 27, tx, 13.5, tz, WHITE, 14), pipe(2.45, 2.45, 1.2, tx, 20, tz, TEAL, 14), pipe(5.6, 2.5, 4, tx, 29, tz, WHITE, 14), pipe(6.1, 6.1, 0.5, tx, 34.9, tz, WHITE, 14), pipe(0.1, 0.2, 8, tx, 39, tz, STEEL, 6), block(14, 5, 11, tx, 2.5, tz + 3, 0xe4dfd2), block(14.2, 1.5, 11.2, tx, 3, tz + 3, 0x35505f));
  for (const [z, hex] of [[14, WHITE], [-66, 0xe8b33a], [-146, WHITE]] as const) {
    // Steps at the door, and a small train of luggage.
    for (let k = 0; k < 6; k++) field.push(block(1.5, 0.3, 0.8, -36.5, 0.5 + k * 0.48, z - 4.4 + k * 0.5, hex));
    for (let k = 0; k < 4; k++) field.push(block(1.6, k ? 1 : 1.5, 2.2, -28, 0.8, z + 10 - k * 2.8, k ? [0x2a6aa3, 0xb7432f, 0x6b7177][k - 1]! : 0xe8b33a));
  }
  add(field).receiveShadow = true;
  add([plain(new THREE.CylinderGeometry(6, 5.4, 3.4, 14).translate(tx, 32.9, tz))], glass);
  const beacon = new THREE.Mesh(keep(new THREE.SphereGeometry(0.5, 8, 6)), red);
  beacon.position.set(tx, 43.2, tz);
  group.add(beacon);

  const plane = keep(jet());
  const parked = new THREE.InstancedMesh(plane, look, 3);
  const dummy = new THREE.Object3D();
  [14, -66, -146].forEach((z, i) => {
    dummy.position.set(-52, 0, z);
    dummy.rotation.set(0, -Math.PI / 2, 0);
    dummy.updateMatrix();
    parked.setMatrixAt(i, dummy.matrix);
  });
  parked.castShadow = true;
  parked.computeBoundingSphere();
  const flyer = new THREE.Mesh(plane, look);
  flyer.visible = false;
  flyer.rotation.order = "YXZ";
  group.add(parked, flyer);

  // --- The arms: one from each side, meeting in the middle.
  const stripes: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 7; k++) stripes.push(block(half / 7, 0.16, 0.1, (k + 0.5) * (half / 7), 0, 0, k % 2 ? 0xf7f7f4 : 0xd9281e));
  const stick = keep(mergeGeometries(stripes)!);
  for (const part of stripes) part.dispose();
  const arms = gates.map((s) => {
    const p = at(s);
    return [-1, 1].map((side) => {
      const arm = new THREE.Mesh(stick, look);
      arm.position.set(p.x + p.rx * side * (half + 0.25), 1.15, p.z + p.rz * side * (half + 0.25));
      arm.rotation.order = "YXZ";
      arm.rotation.y = p.yaw + (side > 0 ? Math.PI : 0);
      group.add(arm);
      return arm;
    });
  });

  return {
    group,
    owned,
    night: (dark: number) => void (glass.emissiveIntensity = 0.04 + dark * 0.95),
    /** 0 is up, and 1 is across the road. */
    lower: (gate: number, down: number) => arms[gate]?.forEach((arm) => (arm.rotation.z = (1 - down) * 1.42)),
    move(time: number) {
      beacon.visible = time % 1.6 < 0.8;
      const t = (time % FLIGHT) / 15;
      flyer.visible = t < 1;
      if (!flyer.visible) return;
      // Down the runway, nose up, and away.
      const up = Math.max(0, t - 0.5) / 0.5;
      flyer.position.set(-178, up * up * 120, 330 - t * t * 760);
      flyer.rotation.x = Math.min(0.26, up * 0.8);
    },
  };
}
