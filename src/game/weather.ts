import * as THREE from "three";

export type WeatherId = "sunny" | "hot" | "rainy" | "cloudy" | "dust";

export type WeatherSpec = {
  id: WeatherId;
  icon: string;
  label: string;
  note: string;
  fogTint: number | null;
  /** How much of the tint the sky takes. */
  tint: number;
  fogScale: number;
  sun: number;
  roadRoughness: number;
  roadShade: number;
  /** Below 1 the wheels slide. */
  grip: number;
  fareBonus: number;
  particleCount: number;
  fallSpeed: number;
  wind: number;
  noise: number;
};

export const WEATHERS: Record<WeatherId, WeatherSpec> = {
  sunny: { id: "sunny", icon: "☀️", label: "صافي", note: "أجرة عادية", fogTint: null, tint: 0, fogScale: 1, sun: 1, roadRoughness: 0.96, roadShade: 1, grip: 1, fareBonus: 1, particleCount: 0, fallSpeed: 0, wind: 0, noise: 0 },
  hot: { id: "hot", icon: "🥵", label: "حر", note: "أجرة +١٠٪", fogTint: 0xe8c796, tint: 0.45, fogScale: 1.2, sun: 1.12, roadRoughness: 0.98, roadShade: 1.05, grip: 1, fareBonus: 1.1, particleCount: 0, fallSpeed: 0, wind: 0, noise: 0 },
  rainy: { id: "rainy", icon: "🌧️", label: "مطر", note: "زحليقة · زباين أكتر · أجرة +٢٠٪", fogTint: 0x6f8599, tint: 0.8, fogScale: 1.6, sun: 0.3, roadRoughness: 0.28, roadShade: 0.62, grip: 0.837, fareBonus: 1.2, particleCount: 900, fallSpeed: 24, wind: 3, noise: 0.024 },
  cloudy: { id: "cloudy", icon: "☁️", label: "غيوم", note: "أجرة +٥٪", fogTint: 0x9aa8b5, tint: 0.72, fogScale: 1.3, sun: 0.42, roadRoughness: 0.85, roadShade: 0.9, grip: 0.95, fareBonus: 1.05, particleCount: 0, fallSpeed: 0, wind: 0, noise: 0.004 },
  dust: { id: "dust", icon: "🌪️", label: "خماسين", note: "رؤية أقل · أجرة +٣٠٪", fogTint: 0xc98f52, tint: 0.82, fogScale: 2.3, sun: 0.55, roadRoughness: 0.95, roadShade: 1.05, grip: 0.9, fareBonus: 1.3, particleCount: 600, fallSpeed: 1.6, wind: 11, noise: 0.02 },
};

const WIDE = 17;
const HIGH = 8;

/** Rain streaks or flying dust in a box that travels with the camera. */
export function createWeather(scene: THREE.Scene) {
  const max = 900;
  const at = new Float32Array(max * 3);
  const ends = new Float32Array(max * 6);
  const rainShape = new THREE.BufferGeometry();
  rainShape.setAttribute("position", new THREE.BufferAttribute(ends, 3));
  const rainMat = new THREE.LineBasicMaterial({ color: 0xe6f3ff, transparent: true, opacity: 0.62, fog: false, depthWrite: false });
  const rain = new THREE.LineSegments(rainShape, rainMat);
  const dustShape = new THREE.BufferGeometry();
  dustShape.setAttribute("position", new THREE.BufferAttribute(at, 3));
  const dustMat = new THREE.PointsMaterial({ color: 0xe0b070, size: 0.16, transparent: true, opacity: 0.8, fog: false, depthWrite: false });
  const spot = document.createElement("canvas");
  spot.width = spot.height = 32;
  const pen = spot.getContext("2d");
  if (pen) {
    const soft = pen.createRadialGradient(16, 16, 1, 16, 16, 16);
    soft.addColorStop(0, "rgba(255,255,255,1)");
    soft.addColorStop(1, "rgba(255,255,255,0)");
    pen.fillStyle = soft;
    pen.fillRect(0, 0, 32, 32);
  }
  const grain = new THREE.CanvasTexture(spot);
  dustMat.map = grain;
  const dust = new THREE.Points(dustShape, dustMat);
  for (const part of [rain, dust]) {
    part.frustumCulled = false;
    part.visible = false;
    scene.add(part);
  }
  let now = WEATHERS.sunny;
  let count = 0;
  const wrap = (value: number, center: number) => center + ((((value - center + WIDE / 2) % WIDE) + WIDE) % WIDE) - WIDE / 2;

  return {
    set(id: WeatherId, light = false) {
      now = WEATHERS[id];
      count = light ? Math.round(now.particleCount * 0.7) : now.particleCount;
      rain.visible = id === "rainy";
      dust.visible = id === "dust";
      rainShape.setDrawRange(0, count * 2);
      dustShape.setDrawRange(0, count);
      for (let i = 0; i < count; i++) at.set([(Math.random() - 0.5) * WIDE, Math.random() * HIGH, (Math.random() - 0.5) * WIDE], i * 3);
    },
    spec: () => now,
    /** Under a roof nothing falls. */
    cover(on: boolean) {
      rain.visible = !on && now.id === "rainy";
      dust.visible = !on && now.id === "dust";
    },
    /** Drops keep their place in the street while the camera passes through them. */
    update(dt: number, x: number, z: number) {
      if (!count || (!rain.visible && !dust.visible)) return;
      for (let i = 0; i < count; i++) {
        const k = i * 3;
        let y = at[k + 1]! - now.fallSpeed * dt;
        if (y < 0) y += HIGH;
        at[k] = wrap(at[k]! + now.wind * dt, x);
        at[k + 1] = y;
        at[k + 2] = wrap(at[k + 2]! + now.wind * 0.3 * dt, z);
        if (rain.visible) ends.set([at[k]!, y, at[k + 2]!, at[k]! - now.wind * 0.035, y + 0.85, at[k + 2]! - now.wind * 0.008], i * 6);
      }
      (rain.visible ? rainShape : dustShape).attributes.position!.needsUpdate = true;
    },
    dispose() {
      scene.remove(rain, dust);
      for (const thing of [rainShape, rainMat, dustShape, dustMat, grain]) thing.dispose();
    },
  };
}
