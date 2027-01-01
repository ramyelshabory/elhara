/** How well each road knows the driver, from 0 to 100. It never fades: whoever was away for a week is still known. */
export type Hoods = Record<string, number>;
export const HOOD_LEVELS = [
  { from: 0, name: "غريب", off: 0 },
  { from: 20, name: "وش مألوف", off: 0.05 },
  { from: 50, name: "ابن المنطقة", off: 0.1 },
  { from: 80, name: "كبير المنطقة", off: 0.15 },
] as const;

const clamp = (value: number) => Math.min(100, Math.max(0, Math.round(value * 100) / 100));
export const standingIn = (hoods: Hoods, road: string) => hoods[road] ?? 0;

export function hoodOf(standing: number) {
  const index = HOOD_LEVELS.filter((level) => standing >= level.from).length - 1;
  return { index, ...HOOD_LEVELS[index]!, next: HOOD_LEVELS[index + 1] ?? null };
}
/** What the stations of the road take off for someone they know. */
export const friendPrice = (price: number, standing: number) => Math.max(1, Math.round(price * (1 - hoodOf(standing).off)));

export type HoodTrip = { clean: boolean; stars: number; regular: boolean; lost: boolean; /** On a line one trip carries a crowd, so each of them counts for less. */ line?: boolean };
export function worthOf(trip: HoodTrip) {
  if (trip.lost) return -2;
  if (trip.line) return trip.clean ? 0.34 : -0.34;
  return (trip.clean ? 1 : -1) + (trip.stars >= 5 ? 1 : 0) + (trip.regular ? 1 : 0);
}
export const MISSION_WORTH = 3;

/** Moves the standing, and tells when the road has started to look at him in a new way. */
export function earnHood(hoods: Hoods, road: string, by: number): { hoods: Hoods; risen: string | null } {
  const before = standingIn(hoods, road);
  const after = clamp(before + by);
  const level = hoodOf(after);
  return { hoods: { ...hoods, [road]: after }, risen: level.index > hoodOf(before).index ? level.name : null };
}

export function readHoods(raw: unknown): Hoods {
  if (!raw || typeof raw !== "object") return {};
  return Object.fromEntries(Object.entries(raw).flatMap(([road, value]) => (/^[a-z0-9-]{2,20}$/.test(road) && typeof value === "number" && Number.isFinite(value) ? [[road, clamp(value)]] : [])));
}

/** What people of the road say to him. Heard, not written. */
export const HOOD_SAID = [
  { man: "مش غريب عليا وشك يا أسطى!", woman: "أنا بشوفك هنا كل يوم يا أسطى!" },
  { man: "المنطقة كلها بقت تعرف شغلك!", woman: "جيراننا كلهم بيركبوا معاك!" },
  { man: "المنطقة دي ماتمشيش من غيرك!", woman: "محدش هنا بيركب غير معاك!" },
] as const;
