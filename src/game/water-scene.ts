import * as THREE from "three";
import { FLOAT_Y, WATER_Y, type WaterZone } from "./water.ts";

type Paint = (color: number, rough?: number, metal?: number) => THREE.Material;
type Crossing = { x: number; z: number };

function ripples() {
  const board = document.createElement("canvas");
  board.width = board.height = 256;
  const ctx = board.getContext("2d");
  if (!ctx) return null;
  ctx.fillStyle = "#dfe9ec";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 150; i++) {
    // Short soft strokes that meet at the edges, so the picture repeats without a seam.
    const x = (i * 97) % 256;
    const y = (i * 61) % 256;
    const w = 18 + ((i * 29) % 46);
    ctx.strokeStyle = i % 3 ? "rgba(255,255,255,0.75)" : "rgba(120,150,165,0.55)";
    ctx.lineWidth = 1 + (i % 3);
    for (const dx of [-256, 0, 256]) {
      ctx.beginPath();
      ctx.moveTo(x + dx, y);
      ctx.quadraticCurveTo(x + dx + w / 2, y - 5 - (i % 5), x + dx + w, y);
      ctx.stroke();
    }
  }
  const map = new THREE.CanvasTexture(board);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

/** The water itself, its shores, and what floats or stands around it. */
export function buildWater(zone: WaterZone, crossings: Crossing[], half: number, buoys: Array<{ x: number; z: number; side: number }>, paint: Paint) {
  const group = new THREE.Group();
  const still = new THREE.Group();
  const owned: Array<{ dispose(): void }> = [];
  const sea = zone.kind === "sea";
  const middle = crossings.reduce((sum, at) => sum + at.x, 0) / Math.max(1, crossings.length);
  const far = sea ? zone.to - 420 : zone.from;
  const put = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number, turn = 0, into: THREE.Object3D = still) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.rotation.y = turn;
    into.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number, color: number, x: number, y: number, z: number, into?: THREE.Object3D) => put(new THREE.BoxGeometry(w, h, d), paint(color, 0.85), x, y, z, 0, into);

  const WIDE = 900;
  const deep = zone.to - far + 40;
  const map = ripples();
  if (map) {
    map.repeat.set(WIDE / 9, deep / 9);
    owned.push(map);
  }
  const water = new THREE.MeshStandardMaterial({ color: sea ? 0x1c93c4 : 0x3f7f7c, map, roughness: 0.2, metalness: 0.15, emissive: new THREE.Color(sea ? 0x06384c : 0x0c2c2a), emissiveIntensity: 0.35 });
  owned.push(water);
  const surface = put(new THREE.PlaneGeometry(WIDE, deep), water, middle, WATER_Y, (zone.to + far) / 2, 0, group);
  surface.rotation.set(-Math.PI / 2, 0, 0);
  surface.receiveShadow = true;

  /** A strip along a shore, open where the road goes down. */
  const along = (z: number, run: (from: number, to: number) => void) => {
    const doors = crossings.filter((at) => Math.abs(at.z - z) < 6).map((at) => at.x).sort((a, b) => a - b);
    let from = middle - WIDE / 2;
    for (const x of doors) {
      run(from, x - half - 0.5);
      from = x + half + 0.5;
    }
    run(from, middle + WIDE / 2);
  };
  for (const [z, out] of sea ? ([[zone.to, -1]] as const) : ([[zone.to, -1], [zone.from, 1]] as const)) {
    along(z, (a, b) => {
      const x = (a + b) / 2;
      if (sea) {
        // Sand going down under the waves, and a white line where they end.
        const sand = box(b - a, 0.2, 13, 0xecd9a8, x, -0.62, z + out * 6.1);
        sand.rotation.x = 0.1 * -out;
        box(b - a, 0.03, 0.5, 0xffffff, x, WATER_Y + 0.02, z + out * 5.6);
      } else {
        box(b - a, 1.5, 0.5, 0xb9ab90, x, -0.62, z + out * 0.1);
        box(b - a, 0.24, 0.7, 0xe6dcc6, x, 0.2, z);
      }
    });
    // Stone cheeks beside the slipway.
    for (const at of crossings) if (Math.abs(at.z - z) < 6) for (const side of [-1, 1]) box(0.5, 1.6, 9, 0xd8cdb4, at.x + side * (half + 0.45), -0.68, z + out * 4.5);
  }

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  if (buoys.length) {
    const cone = new THREE.InstancedMesh(new THREE.ConeGeometry(0.34, 0.95, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), buoys.length);
    owned.push(cone.material as THREE.Material, cone);
    buoys.forEach((at, i) => {
      dummy.position.set(at.x, WATER_Y + 0.32, at.z);
      dummy.rotation.set(0, 0, ((i % 3) - 1) * 0.1);
      dummy.updateMatrix();
      cone.setMatrixAt(i, dummy.matrix);
      cone.setColorAt(i, color.setHex(at.side > 0 ? 0x24a35a : 0xe0432f));
    });
    cone.computeBoundingSphere();
    cone.userData.instanced = true;
    group.add(cone);
  }

  // --- Boats that never cross the lane of the road
  const boats: Array<{ at: THREE.Object3D; from: number; to: number; speed: number; phase: number }> = [];
  const xs = crossings.map((at) => at.x);
  const left = Math.min(...xs) - half - 12;
  const right = Math.max(...xs) + half + 12;
  const felucca = (hull: number, sail: number) => {
    const boat = new THREE.Group();
    const wood = new THREE.CylinderGeometry(0.9, 0.55, 5.4, 10, 1, false, 0, Math.PI);
    wood.rotateZ(Math.PI / 2);
    wood.rotateX(Math.PI / 2);
    const body = put(wood, paint(hull, 0.7), 0, 0.35, 0, 0, boat);
    body.scale.set(1, 0.8, 1);
    put(new THREE.CylinderGeometry(0.05, 0.07, 5.6, 6), paint(0x6a4526, 0.8), 0.5, 2.9, 0, 0, boat);
    const cloth = new THREE.BufferGeometry();
    cloth.setAttribute("position", new THREE.BufferAttribute(new Float32Array([0.5, 6.6, 0, 0.45, 0.9, 0.1, -2.7, 1.3, 0.35]), 3));
    cloth.computeVertexNormals();
    const canvas = new THREE.MeshStandardMaterial({ color: sail, roughness: 0.9, side: THREE.DoubleSide });
    owned.push(canvas);
    put(cloth, canvas, 0, 0, 0, 0, boat);
    return boat;
  };
  const lanes = sea ? [zone.to - 40, zone.to - 95, zone.to - 175, zone.to - 230] : [zone.from + 24, (zone.from + zone.to) / 2, zone.to - 24];
  lanes.forEach((z, i) => {
    const inner = i % 2 === 0;
    // On the sea the loop closes behind the bay, so the boats inside it stay between its sides.
    const spans: Array<[number, number]> = [[left - 130, left], [right, right + 130]];
    if (inner && xs.length > 1 && !(sea && i > 1)) spans.push([Math.min(...xs) + half + 12, Math.max(...xs) - half - 12]);
    spans.forEach(([from, to], k) => {
      if (to - from < 14) return;
      const boat = felucca([0x7a4a2c, 0x2f6b8a, 0xf2efe6, 0x9a3a2a][(i + k) % 4]!, [0xf7f3e8, 0xf0dfb8, 0xffffff][(i + k) % 3]!);
      boat.position.set(from + ((i * 37 + k * 53) % 100) / 100 * (to - from), WATER_Y - 0.2, z);
      group.add(boat);
      boats.push({ at: boat, from, to, speed: 1.1 + ((i + k) % 3) * 0.5, phase: i * 2 + k });
    });
  });

  // --- What stands far away
  if (sea) {
    // A lighthouse on a rock, in the middle of the loop.
    const cx = middle;
    const cz = zone.to - 62;
    const rock = put(new THREE.DodecahedronGeometry(9, 0), paint(0x9a8f7c, 0.95), cx, WATER_Y - 3.4, cz);
    rock.scale.set(1.2, 0.62, 1);
    for (let i = 0; i < 5; i++) put(new THREE.CylinderGeometry(2 - i * 0.22, 2.2 - i * 0.22, 3.2, 14), paint(i % 2 ? 0xd23b2c : 0xf7f5ee, 0.6), cx, 2.9 + i * 3.2, cz);
    put(new THREE.CylinderGeometry(1.5, 1.5, 0.3, 14), paint(0x2a2e34, 0.6), cx, 17.6, cz);
    const lamp = new THREE.MeshStandardMaterial({ color: 0xfff1bd, emissive: new THREE.Color(0xffd36a), emissiveIntensity: 1.1 });
    owned.push(lamp);
    put(new THREE.CylinderGeometry(0.75, 0.75, 1.7, 12), lamp, cx, 18.6, cz);
    put(new THREE.ConeGeometry(1.2, 1.3, 14), paint(0xd23b2c, 0.6), cx, 20.1, cz);
  } else {
    // The tower on the island, a lattice of slim ribs that opens at the top like a lotus.
    const cx = middle;
    const cz = zone.from - 60;
    const ribs = paint(0xe9dcc0, 0.8);
    put(new THREE.CylinderGeometry(2.1, 2.6, 58, 12), paint(0xcdbb98, 0.9), cx, 29, cz);
    for (let i = 0; i < 12; i++) {
      const turn = (i / 12) * Math.PI * 2;
      const rib = put(new THREE.BoxGeometry(0.28, 58, 0.28), ribs, cx + Math.cos(turn) * 2.7, 29, cz + Math.sin(turn) * 2.7);
      rib.rotation.set(Math.sin(turn) * -0.012, 0, Math.cos(turn) * 0.012);
    }
    put(new THREE.CylinderGeometry(4.2, 2.6, 5, 16), ribs, cx, 60.5, cz);
    put(new THREE.CylinderGeometry(3.6, 4.2, 1.6, 16), paint(0x8fb7c4, 0.3), cx, 63.6, cz);
    put(new THREE.CylinderGeometry(0.12, 0.3, 14, 6), paint(0xc8402f, 0.6), cx, 71, cz);
    // The city along both banks.
    const tall: Array<[number, number]> = [];
    for (const [z, out] of [[zone.to, 1], [zone.from, -1]] as const) for (let x = -300; x <= 300; x += 15) {
      const at = middle + x;
      if (at > left - 22 && at < right + 22) continue;
      tall.push([at, z + out * (16 + ((x * 7) % 9))]);
    }
    const homes = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 }), tall.length);
    owned.push(homes.material as THREE.Material, homes);
    const tints = [0xe8d3ac, 0xd9c39c, 0xcfd6d6, 0xf0e2c6, 0xc9ae88];
    tall.forEach(([x, z], i) => {
      const high = 13 + ((i * 47) % 30);
      dummy.position.set(x, high / 2 - 0.1, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(12.5, high, 12);
      dummy.updateMatrix();
      homes.setMatrixAt(i, dummy.matrix);
      homes.setColorAt(i, color.setHex(tints[i % tints.length]!));
    });
    dummy.scale.set(1, 1, 1);
    homes.computeBoundingSphere();
    group.add(homes);
  }
  group.add(still);

  return {
    group,
    still,
    owned,
    /** Moves the surface and the boats. */
    move(time: number, dt: number) {
      if (map) map.offset.set(Math.sin(time * 0.12) * 0.4, time * (sea ? 0.05 : 0.018));
      surface.position.y = WATER_Y + (sea ? Math.sin(time * 1.1) * 0.035 : 0);
      for (const boat of boats) {
        boat.at.position.x += boat.speed * dt;
        if (boat.at.position.x > boat.to || boat.at.position.x < boat.from) {
          boat.speed = -boat.speed;
          boat.at.position.x = Math.max(boat.from, Math.min(boat.to, boat.at.position.x));
        }
        boat.at.rotation.set(Math.sin(time * 0.9 + boat.phase) * 0.05, boat.speed < 0 ? Math.PI : 0, 0);
      }
    },
  };
}

/** Two orange floats, the straps that hold them, and a small motor behind. Origin is the vehicle's own floor. */
export function buildFloats(half: readonly [number, number], paint: Paint) {
  const [wide, long] = half;
  const kit = new THREE.Group();
  const y = WATER_Y - FLOAT_Y + 0.05;
  const thick = Math.min(0.24, wide * 0.36);
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, up: number, z: number) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, up, z);
    mesh.castShadow = true;
    kit.add(mesh);
    return mesh;
  };
  const orange = paint(0xff7a1f, 0.45);
  const dark = paint(0x22262c, 0.6, 0.2);
  for (const side of [-1, 1]) {
    const tube = new THREE.CapsuleGeometry(thick, long * 1.9, 4, 12);
    tube.rotateX(Math.PI / 2);
    add(tube, orange, side * (wide + thick * 0.7), y, 0);
    for (const z of [-long * 0.55, 0, long * 0.55]) add(new THREE.CylinderGeometry(thick + 0.012, thick + 0.012, 0.09, 12).rotateX(Math.PI / 2), paint(0xf7f5ee, 0.6), side * (wide + thick * 0.7), y, z);
  }
  add(new THREE.BoxGeometry(0.2, 0.34, 0.22), dark, 0, y + 0.3, long + 0.26);
  add(new THREE.BoxGeometry(0.07, 0.5, 0.09), dark, 0, y - 0.08, long + 0.28);
  return kit;
}

/** One soft round patch of white water. */
function froth() {
  const board = document.createElement("canvas");
  board.width = board.height = 64;
  const ctx = board.getContext("2d");
  if (!ctx) return null;
  const fade = ctx.createRadialGradient(32, 32, 2, 32, 32, 31);
  fade.addColorStop(0, "rgba(255,255,255,0.85)");
  fade.addColorStop(0.45, "rgba(255,255,255,0.4)");
  fade.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(board);
}

/** White water: a trail behind whoever swims, and a splash when they go in. */
export function makeFoam(max = 64) {
  const map = froth();
  const patch = new THREE.PlaneGeometry(2, 2);
  patch.rotateX(-Math.PI / 2);
  const trail = new THREE.InstancedMesh(patch, new THREE.MeshBasicMaterial({ color: 0xf4fbfc, map, transparent: true, opacity: 0.7, depthWrite: false }), max);
  const spray = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), new THREE.MeshStandardMaterial({ color: 0xf4fbfc, roughness: 0.8 }), max);
  const mesh = new THREE.Group();
  for (const part of [trail, spray]) {
    part.frustumCulled = false;
    part.count = 0;
    mesh.add(part);
  }
  type Drop = { x: number; y: number; z: number; vx: number; vy: number; vz: number; left: number; life: number; size: number };
  const patches: Drop[] = [];
  const drops: Drop[] = [];
  const dummy = new THREE.Object3D();
  const push = (list: Drop[], drop: Drop) => {
    if (list.length >= max) list.shift();
    list.push(drop);
  };
  const draw = (part: THREE.InstancedMesh, list: Drop[], dt: number, falls: boolean) => {
    for (let i = list.length - 1; i >= 0; i--) {
      const drop = list[i]!;
      drop.left -= dt;
      if (drop.left <= 0) {
        list.splice(i, 1);
        continue;
      }
      drop.x += drop.vx * dt;
      drop.z += drop.vz * dt;
      if (falls) {
        drop.vy -= 9 * dt;
        drop.y = Math.max(WATER_Y, drop.y + drop.vy * dt);
      }
    }
    list.forEach((drop, i) => {
      const age = 1 - drop.left / drop.life;
      dummy.position.set(drop.x, drop.y, drop.z);
      dummy.scale.setScalar(falls ? drop.size * (1 - age * 0.6) : drop.size * (0.6 + age * 1.6) * Math.min(1, (1 - age) * 2.2));
      dummy.updateMatrix();
      part.setMatrixAt(i, dummy.matrix);
    });
    part.count = list.length;
    part.instanceMatrix.needsUpdate = true;
  };
  return {
    mesh,
    trail(x: number, z: number, vx: number, vz: number, size: number) {
      push(patches, { x, y: WATER_Y + 0.05, z, vx, vy: 0, vz, left: 1.8, life: 1.8, size });
    },
    splash(x: number, z: number, power: number) {
      for (let i = 0; i < 18; i++) {
        const turn = (i / 18) * Math.PI * 2;
        const out = (1.2 + (i % 4) * 0.5) * power;
        push(drops, { x, y: WATER_Y, z, vx: Math.cos(turn) * out, vy: (2.2 + (i % 3) * 0.8) * power, vz: Math.sin(turn) * out, left: 0.9, life: 0.9, size: 0.05 + (i % 3) * 0.025 });
        if (i % 3 === 0) push(patches, { x, y: WATER_Y + 0.05, z, vx: Math.cos(turn) * out * 0.8, vy: 0, vz: Math.sin(turn) * out * 0.8, left: 1.4, life: 1.4, size: 0.9 });
      }
    },
    step(dt: number) {
      draw(trail, patches, dt, false);
      draw(spray, drops, dt, true);
    },
    dispose() {
      map?.dispose();
      for (const part of [trail, spray]) {
        part.geometry.dispose();
        (part.material as THREE.Material).dispose();
        part.dispose();
      }
    },
  };
}
