import * as THREE from "three";
import { arabic } from "./service-menu.ts";
import { lightAt, type Light } from "./signals.ts";

type Spot = { x: number; z: number; rx: number; rz: number; tx: number; tz: number; yaw: number };
type Paint = (color: number, rough?: number, metal?: number) => THREE.Material;
const LAMPS: Light[] = ["stop", "slow", "go"];
const BRIGHT = { stop: 0xff2a18, slow: 0xffb020, go: 0x28e070 } as const;

/** Lamps on both masts of every crossing, the painted crossing itself, and one board that counts down at the next light. */
export function buildSignals(signals: readonly number[], half: number, back: number, at: (s: number) => Spot, paint: Paint) {
  const group = new THREE.Group();
  const owned: Array<{ dispose(): void }> = [];
  const keep = <T extends { dispose(): void }>(thing: T) => (owned.push(thing), thing);
  const bulb = keep(new THREE.CircleGeometry(0.15, 18));
  const shell = keep(new THREE.BoxGeometry(0.46, 1.24, 0.24));
  const hood = keep(new THREE.BoxGeometry(0.34, 0.04, 0.2));
  const on = Object.fromEntries(LAMPS.map((light) => [light, keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(BRIGHT[light]).multiplyScalar(1.7) }))])) as unknown as Record<Light, THREE.Material>;
  const off = Object.fromEntries(LAMPS.map((light) => [light, keep(new THREE.MeshStandardMaterial({ color: new THREE.Color(BRIGHT[light]).multiplyScalar(0.16), roughness: 0.4 }))])) as unknown as Record<Light, THREE.Material>;
  const still = new THREE.Group();
  const heads = signals.map((s) => {
    const spot = at(s);
    const lamps: Array<{ light: Light; mesh: THREE.Mesh }> = [];
    for (const side of [-1, 1]) for (const [across, high] of [[half - 4.1, 5.75], [half - 1.6, 5.75], [half + 0.55, 3.1]] as const) {
      const head = new THREE.Group();
      head.position.set(spot.x + spot.rx * across * side, high, spot.z + spot.rz * across * side);
      head.rotation.y = spot.yaw;
      const box = new THREE.Mesh(shell, paint(0x1b1d20, 0.5));
      box.castShadow = true;
      head.add(box);
      LAMPS.forEach((light, i) => {
        const y = 0.39 - i * 0.39;
        const lamp = new THREE.Mesh(bulb, off[light]);
        lamp.position.set(0, y, 0.125);
        const cap = new THREE.Mesh(hood, box.material);
        cap.position.set(0, y + 0.17, 0.2);
        head.add(lamp, cap);
        lamps.push({ light, mesh: lamp });
      });
      group.add(head);
    }
    // Stripes for the people, and the line to stop behind.
    const white = paint(0xf3f3ee, 0.6);
    for (let x = -half + 0.8; x < half - 0.4; x += 1.05) {
      const p = at(s - 2.4);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.02, 2.4), white);
      stripe.position.set(p.x + p.rx * x, 0.105, p.z + p.rz * x);
      stripe.rotation.y = p.yaw;
      still.add(stripe);
    }
    const p = at(s - back);
    const line = new THREE.Mesh(new THREE.BoxGeometry(half * 2 - 1, 0.02, 0.4), white);
    line.position.set(p.x, 0.105, p.z);
    line.rotation.y = p.yaw;
    still.add(line);
    return { lamps, shown: "" };
  });

  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 96;
  const ink = canvas.getContext("2d");
  const map = keep(new THREE.CanvasTexture(canvas));
  map.colorSpace = THREE.SRGBColorSpace;
  const count = new THREE.Mesh(keep(new THREE.PlaneGeometry(1.05, 0.78)), keep(new THREE.MeshBasicMaterial({ map })));
  group.add(count);
  let words = "";

  return {
    group,
    still,
    owned,
    update(time: number, next: number) {
      heads.forEach((head, i) => {
        const { light } = lightAt(i, time);
        if (head.shown === light) return;
        head.shown = light;
        for (const lamp of head.lamps) lamp.mesh.material = (lamp.light === light ? on : off)[lamp.light];
      });
      count.visible = next >= 0;
      if (next < 0) return;
      const { light, left } = lightAt(next, time);
      const text = `${next}/${light}/${Math.ceil(left)}`;
      if (text === words || !ink) return;
      words = text;
      const spot = at(signals[next]!);
      const across = half - 2.85;
      count.position.set(spot.x + spot.rx * across + spot.tx * -0.14, 5.75, spot.z + spot.rz * across + spot.tz * -0.14);
      count.rotation.y = spot.yaw;
      ink.fillStyle = "#101214";
      ink.fillRect(0, 0, 128, 96);
      ink.fillStyle = `#${BRIGHT[light].toString(16).padStart(6, "0")}`;
      ink.font = "800 74px Cairo, Tahoma, sans-serif";
      ink.textAlign = "center";
      ink.textBaseline = "middle";
      ink.fillText(arabic(Math.ceil(left)), 64, 52);
      map.needsUpdate = true;
    },
  };
}
