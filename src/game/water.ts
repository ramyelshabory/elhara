/** Roads that go into the water. The wet part is a strip across the map, so its shores are straight lines. */
export type WaterZone = { kind: "river" | "sea"; from: number; to: number };

export const WATER_Y = -0.6;
/** How deep a floating vehicle sits: its floor just over the surface. */
export const FLOAT_Y = -0.74;
/** Length of the slipway, from dry road to the bottom. */
export const SLIP = 15;
const BED = -1.35;

/** Metres from the shore into the water at this z. Negative on land. */
export const offShore = (zone: WaterZone | null, z: number) => (zone ? Math.min(z - zone.from, zone.to - z) : -Infinity);
/** True in the water, or closer to it than `margin`. */
export const isWet = (zone: WaterZone | null, z: number, margin = 0) => offShore(zone, z) > -margin;

/** Height of the road surface, which slides under the water and ends there. */
export function roadLevel(zone: WaterZone | null, z: number) {
  const out = offShore(zone, z);
  if (out <= 0) return 0;
  return Math.max(BED, (out / SLIP) * BED);
}
export const roadGone = (zone: WaterZone | null, z: number) => offShore(zone, z) >= SLIP;

/** Where the wheels are: on the slipway until it is deeper than the vehicle floats. */
export const rideLevel = (zone: WaterZone | null, z: number) => Math.max(roadLevel(zone, z), FLOAT_Y);
/** 0 on wheels, 1 fully afloat. */
export function swimShare(zone: WaterZone | null, z: number) {
  const out = offShore(zone, z);
  const start = (FLOAT_Y / BED) * SLIP;
  return Math.max(0, Math.min(1, (out - start + 1.5) / 3));
}

/** The first dry place from `s` onward, with room to stop before the shore. */
export function dryFrom(zone: WaterZone | null, s: number, zAt: (s: number) => number, margin = 9) {
  if (!zone) return s;
  let at = s;
  for (let guard = 0; guard < 400 && isWet(zone, zAt(at), margin); guard++) at += 3;
  return at;
}

/** On the water a wheel only pushes water: slower, wider turns, and a long slide. */
export const SWIM = { pace: 0.74, turn: 0.82, grip: 0.62 } as const;

/** Half width and half length of the hull that the floats go around. */
export const HULL = {
  tuktuk: [0.6, 1.0],
  moto: [0.6, 1.3],
  car: [0.76, 1.62],
  bus: [0.88, 2.2],
  scooter: [0.34, 0.82],
  bicycle: [0.32, 0.8],
} as const;

export const WATER_LINES = {
  in: {
    man: ["يا نهار أبيض! إحنا في الميه!", "يا أسطى أنا ما بعرفش أعوم!"],
    woman: ["يا نهار أبيض! إحنا في الميه!", "يا أسطى أنا ما بعرفش أعوم!"],
  },
  driver: ["متقلقوش، بتعوم زي البط!", "دي أحلى حتة في السكة!"],
  out: {
    man: ["الحلاوة! وفّرنا زحمة الكوبري!"],
    woman: ["الحلاوة! وفّرنا زحمة الكوبري!"],
  },
} as const;
export const WATER_SPOKEN = (["man", "woman"] as const).flatMap((voice) => [...WATER_LINES.in[voice], ...WATER_LINES.driver, ...WATER_LINES.out[voice]].map((text) => ({ voice, text })));
