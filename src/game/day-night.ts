/** Seconds for one full day in «يوم كامل». */
export const DAY_SECONDS = 120;
/** Every race and shift in «يوم كامل» starts at ten in the morning. */
export const START_HOUR = 10;

/** The city's busy hours: to work in the morning, and home in the afternoon. */
export const RUSH_HOURS = [[7, 10], [14, 18]] as const;
export const RUSH_FARE = 2;
export const isRush = (hour: number) => RUSH_HOURS.some(([from, to]) => wrapHour(hour) >= from && wrapHour(hour) < to);

export type TimeChoice = "cycle" | "day" | "sunset" | "night";
export type EnvName = "day" | "sunset" | "night";

/** A fixed choice is simply the same sky with the clock stopped. */
export const FIXED_HOUR: Record<Exclude<TimeChoice, "cycle">, number> = { day: 12, sunset: 17.8, night: 23 };

type Look = {
  top: number;
  mid: number;
  horizon: number;
  fog: number;
  fogDensity: number;
  hemiSky: number;
  hemiGround: number;
  hemi: number;
  sun: number;
  fill: number;
  fillPower: number;
  env: number;
  exposure: number;
};

const NIGHT: Look = {
  top: 0x05070f, mid: 0x0d1733, horizon: 0x24365f, fog: 0x1a2744, fogDensity: 0.0125,
  hemiSky: 0x9eb4de, hemiGround: 0x4a3a2c, hemi: 3.1, sun: 0xd5def2, fill: 0x8ea0c4, fillPower: 0.34, env: 0.25, exposure: 0.65,
};
const DAWN: Look = {
  top: 0x5f86bd, mid: 0xc9a6b4, horizon: 0xffb48c, fog: 0xe8b9a4, fogDensity: 0.0115,
  hemiSky: 0xffd9cc, hemiGround: 0x5e5a5c, hemi: 0.95, sun: 0xffbf96, fill: 0x9fb4d8, fillPower: 0.42, env: 0.8, exposure: 1.0,
};
const DAY: Look = {
  top: 0x2f8fdc, mid: 0x62b6ee, horizon: 0xbfe2f6, fog: 0xb9d9ee, fogDensity: 0.0098,
  hemiSky: 0xd7eeff, hemiGround: 0x8d9a6a, hemi: 0.85, sun: 0xfff6e4, fill: 0xc5d7ef, fillPower: 0.55, env: 1, exposure: 1.1,
};
const SUNSET: Look = {
  top: 0x5f8fbe, mid: 0xe9a57c, horizon: 0xf08a4b, fog: 0xd9a27c, fogDensity: 0.0112,
  hemiSky: 0xffd7b8, hemiGround: 0x3e5568, hemi: 0.68, sun: 0xffc27a, fill: 0x8fb4d8, fillPower: 0.4, env: 0.9, exposure: 1.05,
};
const DUSK: Look = {
  top: 0x182248, mid: 0x5a4678, horizon: 0xb8627a, fog: 0x6a4f72, fogDensity: 0.012,
  hemiSky: 0xc0a8d0, hemiGround: 0x443848, hemi: 1.8, sun: 0xffa070, fill: 0x8a94c0, fillPower: 0.32, env: 0.55, exposure: 0.88,
};

const KEYS: Array<[number, Look]> = [
  [0, NIGHT], [4.8, NIGHT], [6.2, DAWN], [8.4, DAY], [15.8, DAY], [17.8, SUNSET], [19.2, DUSK], [20.6, NIGHT], [24, NIGHT],
];

export function wrapHour(hour: number) {
  return ((hour % 24) + 24) % 24;
}

export function mixHex(a: number, b: number, t: number) {
  const channel = (shift: number) => {
    const from = (a >> shift) & 255;
    return Math.round(from + (((b >> shift) & 255) - from) * t) << shift;
  };
  return channel(16) | channel(8) | channel(0);
}

function ramp(value: number, from: number, to: number) {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

/** 0 by day, 1 at night. Headlights, bulbs, windows and stars all follow this one number. */
export function nightAmount(hour: number) {
  const h = wrapHour(hour);
  return h < 12 ? 1 - ramp(h, 4.9, 6.6) : ramp(h, 17.4, 19.9);
}

/** Sun or moon. Both stay high enough to keep long shadows off the road. */
function sunAt(hour: number) {
  const moon = hour >= 19.4 || hour < 5.2;
  const swing = moon ? (wrapHour(hour - 19.4) / 9.8) * Math.PI : ((hour - 5.2) / 14.2) * Math.PI;
  const power = moon
    ? 0.85 * Math.min(ramp(wrapHour(hour - 19.4), 0, 1.4), ramp(wrapHour(5.2 - hour), 0, 1.2))
    : 2.55 * Math.min(ramp(hour, 5.2, 8), 1 - ramp(hour, 17.2, 19.4) * 1);
  const x = Math.cos(swing) * 0.78;
  const y = 0.72 + Math.sin(swing) * 0.5;
  const z = 0.42;
  const length = Math.hypot(x, y, z);
  return { power, x: x / length, y: y / length, z: z / length, moon };
}

/** Reflections use three baked maps. The dip hides the moment one replaces another. */
function envAt(hour: number): { name: EnvName; dip: number } {
  const swaps = [5.6, 7.3, 16.8, 19.4];
  const name: EnvName = hour < 5.6 || hour >= 19.4 ? "night" : hour < 7.3 || hour >= 16.8 ? "sunset" : "day";
  const near = Math.min(...swaps.map((swap) => Math.abs(hour - swap)));
  return { name, dip: 0.45 + 0.55 * ramp(near, 0, 0.5) };
}

export function skyAt(hourRaw: number) {
  const hour = wrapHour(hourRaw);
  let index = 0;
  while (index < KEYS.length - 2 && hour >= KEYS[index + 1]![0]) index++;
  const [from, a] = KEYS[index]!;
  const [to, b] = KEYS[index + 1]!;
  const t = ramp(hour, from, to);
  const look = {} as Look;
  for (const key of Object.keys(a) as Array<keyof Look>) {
    const color = key !== "fogDensity" && key !== "hemi" && key !== "fillPower" && key !== "env" && key !== "exposure";
    look[key] = color ? mixHex(a[key], b[key], t) : a[key] + (b[key] - a[key]) * t;
  }
  const env = envAt(hour);
  return { ...look, env: look.env * env.dip, envName: env.name, night: nightAmount(hour), light: sunAt(hour), hour };
}

export type Sky = ReturnType<typeof skyAt>;

export function advanceHour(hour: number, seconds: number, daySeconds = DAY_SECONDS) {
  return wrapHour(hour + (seconds / Math.max(1, daySeconds)) * 24);
}
