import * as THREE from "three";

/** One soft round spot, used for shadows, smoke and lamp glow. */
export function softSpot(inner = 0) {
  const board = document.createElement("canvas");
  board.width = board.height = 64;
  const g = board.getContext("2d");
  if (!g) return null;
  const soft = g.createRadialGradient(32, 32, inner * 32, 32, 32, 32);
  soft.addColorStop(0, "#ffffff");
  soft.addColorStop(0.5, "#6e6e6e");
  soft.addColorStop(1, "#000000");
  g.fillStyle = soft;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(board);
}

/** Black tyre marks: a ring of short strips, where the newest replaces the oldest. */
export function makeSkids(pieces = 260, life = 14) {
  const geometry = new THREE.BufferGeometry();
  const spots = new THREE.BufferAttribute(new Float32Array(pieces * 12), 3).setUsage(THREE.DynamicDrawUsage);
  const inks = new THREE.BufferAttribute(new Float32Array(pieces * 16), 4).setUsage(THREE.DynamicDrawUsage);
  const order: number[] = [];
  for (let i = 0; i < pieces; i++) order.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3);
  geometry.setAttribute("position", spots);
  geometry.setAttribute("color", inks);
  geometry.setIndex(order);
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.visible = false;
  const born = new Float32Array(pieces).fill(-1e9);
  const depth = new Float32Array(pieces);
  const last: Array<{ x: number; z: number } | null> = [];
  let next = 0;
  let clock = 0;
  let tick = 0;
  return {
    mesh,
    /** Called each frame for each wheel. Depth 0 lifts the pen. */
    mark(wheel: number, x: number, z: number, dark: number, wide: number) {
      const from = last[wheel];
      if (dark <= 0.02) {
        last[wheel] = null;
        return;
      }
      if (!from) {
        last[wheel] = { x, z };
        return;
      }
      const dx = x - from.x;
      const dz = z - from.z;
      const long = Math.hypot(dx, dz);
      if (long < 0.22) return;
      last[wheel] = { x, z };
      if (long > 2.5) return;
      const nx = (-dz / long) * wide * 0.5;
      const nz = (dx / long) * wide * 0.5;
      const at = next * 4;
      spots.setXYZ(at, from.x + nx, 0.068, from.z + nz);
      spots.setXYZ(at + 1, from.x - nx, 0.068, from.z - nz);
      spots.setXYZ(at + 2, x + nx, 0.068, z + nz);
      spots.setXYZ(at + 3, x - nx, 0.068, z - nz);
      for (let i = 0; i < 4; i++) inks.setXYZW(at + i, 0.02, 0.02, 0.022, dark * 0.62);
      born[next] = clock;
      depth[next] = dark * 0.62;
      next = (next + 1) % pieces;
      spots.needsUpdate = inks.needsUpdate = true;
      mesh.visible = true;
    },
    update(dt: number) {
      clock += dt;
      tick -= dt;
      if (!mesh.visible || tick > 0) return;
      tick = 0.25;
      let any = false;
      for (let i = 0; i < pieces; i++) {
        const age = (clock - born[i]!) / life;
        if (age > 1.1) continue;
        const left = depth[i]! * Math.max(0, Math.min(1, (1 - age) * 2.5));
        for (let k = 0; k < 4; k++) inks.setW(i * 4 + k, left);
        any = true;
      }
      inks.needsUpdate = true;
      mesh.visible = any;
    },
    clear() {
      born.fill(-1e9);
      inks.array.fill(0);
      inks.needsUpdate = true;
      last.length = 0;
      mesh.visible = false;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}

const PUFFS = {
  tyre: { life: 0.95, size: 0.28, grow: 1.25, dark: 0.42, shade: 0.82, rise: 0.5 },
  pipe: { life: 0.6, size: 0.09, grow: 0.55, dark: 0.34, shade: 0.36, rise: 0.35 },
  soil: { life: 1.1, size: 0.3, grow: 1.9, dark: 0.3, shade: -0.72, rise: 0.4 },
  dust: { life: 0.8, size: 0.25, grow: 1.1, dark: 0.14, shade: 0.74, rise: 0.25 },
} as const;

/** Tyre smoke and exhaust. Every puff grows, rises and fades on its own. */
export function makePuffs(count = 56) {
  const geometry = new THREE.BufferGeometry();
  const spots = new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const looks = new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("position", spots);
  geometry.setAttribute("look", looks);
  const map = softSpot();
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { map: { value: map }, tall: { value: 400 }, light: { value: 1 } },
    vertexShader: "attribute vec3 look; varying vec2 v; uniform float tall; void main(){ vec4 at = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * at; gl_PointSize = look.x * tall * projectionMatrix[1][1] / max(0.4, -at.z); v = look.yz; }",
    fragmentShader: "uniform sampler2D map; uniform float light; varying vec2 v; void main(){ float a = texture2D(map, gl_PointCoord).r * v.x; if (a < 0.004) discard; vec3 c = v.y < 0.0 ? vec3(1.0, 0.8, 0.56) * -v.y : vec3(v.y); gl_FragColor = vec4(c * light, a);\n#include <colorspace_fragment>\n}",
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.visible = false;
  type Puff = { age: number; life: number; size: number; grow: number; dark: number; shade: number; vx: number; vy: number; vz: number };
  const list: Puff[] = Array.from({ length: count }, () => ({ age: 1, life: 1, size: 0, grow: 0, dark: 0, shade: 1, vx: 0, vy: 0, vz: 0 }));
  let next = 0;
  let live = false;
  return {
    points,
    add(x: number, y: number, z: number, kind: keyof typeof PUFFS, strength: number, vx = 0, vz = 0) {
      const puff = list[next]!;
      const look = PUFFS[kind];
      spots.setXYZ(next, x, y, z);
      Object.assign(puff, { age: 0, life: look.life, size: look.size, grow: look.grow, dark: look.dark * strength, shade: look.shade, vx: vx + (Math.random() - 0.5) * 0.5, vy: look.rise, vz: vz + (Math.random() - 0.5) * 0.5 });
      next = (next + 1) % count;
      live = true;
    },
    update(dt: number, height: number, light: number) {
      points.visible = live;
      if (!live) return;
      material.uniforms.tall!.value = height * 0.5;
      material.uniforms.light!.value = light;
      live = false;
      list.forEach((puff, i) => {
        if (puff.age >= puff.life) {
          looks.setXYZ(i, 0, 0, 0);
          return;
        }
        live = true;
        puff.age += dt;
        const t = Math.min(1, puff.age / puff.life);
        spots.setXYZ(i, spots.getX(i) + puff.vx * dt, spots.getY(i) + puff.vy * dt, spots.getZ(i) + puff.vz * dt);
        looks.setXYZ(i, puff.size + puff.grow * t, puff.dark * Math.min(1, t * 8) * (1 - t), puff.shade);
      });
      spots.needsUpdate = looks.needsUpdate = true;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      map?.dispose();
    },
  };
}

/** Red glow on the rear lamps, and white reversing lamps beside them. Both hang on the part that leans. */
export function rearLamps(root: THREE.Object3D, tail: THREE.Material, reversing: boolean) {
  const spot = softSpot();
  const red = new THREE.SpriteMaterial({ map: spot, color: 0xff2210, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const clear = new THREE.SpriteMaterial({ map: spot, color: 0xf4f7ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const bulb = new THREE.MeshStandardMaterial({ color: 0xd9dde2, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.3 });
  const shape = new THREE.BoxGeometry(0.1, 0.06, 0.03);
  const places: THREE.Vector3[] = [];
  let hold: THREE.Object3D | null = null;
  root.updateWorldMatrix(true, true);
  const toRoot = root.matrixWorld.clone().invert();
  const point = new THREE.Vector3();
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh) || node.material !== tail) return;
    hold ??= node.parent;
    const spots = node.geometry.getAttribute("position") as THREE.BufferAttribute;
    const sides = [new THREE.Box3(), new THREE.Box3()];
    const into = toRoot.clone().multiply(node.matrixWorld);
    for (let i = 0; i < spots.count; i++) {
      point.fromBufferAttribute(spots, i).applyMatrix4(into);
      sides[point.x < 0 ? 0 : 1]!.expandByPoint(point);
    }
    for (const side of sides) if (!side.isEmpty()) places.push(new THREE.Vector3((side.min.x + side.max.x) / 2, (side.min.y + side.max.y) / 2, side.max.z + 0.03));
  });
  const dispose = () => [spot, red, clear, bulb, shape].forEach((item) => item?.dispose());
  if (!hold || !places.length) return { set: () => {}, dispose };
  const parent = hold as THREE.Object3D;
  const put = (thing: THREE.Object3D, at: THREE.Vector3) => {
    root.add(thing);
    thing.position.copy(at);
    thing.updateWorldMatrix(true, false);
    // Moves it under the body without moving it in the world.
    parent.attach(thing);
  };
  for (const at of places) {
    const glow = new THREE.Sprite(red);
    glow.scale.setScalar(0.5);
    put(glow, at);
    if (!reversing || Math.abs(at.x) < 0.12) continue;
    const near = at.clone();
    near.x *= 0.62;
    put(new THREE.Mesh(shape, bulb), near);
    const shine = new THREE.Sprite(clear);
    shine.scale.setScalar(0.3);
    put(shine, near.clone().setZ(near.z + 0.03));
  }
  return {
    set(brake: boolean, back: boolean, night: number) {
      red.opacity = brake ? 0.6 + night * 0.15 : night * 0.3;
      clear.opacity = back ? 0.4 + night * 0.4 : 0;
      bulb.emissiveIntensity = back ? 3.4 : 0;
    },
    dispose,
  };
}
