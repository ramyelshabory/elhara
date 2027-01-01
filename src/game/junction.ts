/** The roads that meet at the square, and where each side of it leads. Going straight stays on the road. */
export const JUNCTIONS = {
  hara: { right: "haram", left: "country" },
  haram: { right: "hara", left: "country" },
  country: { right: "haram", left: "hara" },
} as const;
export type LinkedRoad = keyof typeof JUNCTIONS;
export const isLinked = (road: string): road is LinkedRoad => road in JUNCTIONS;
export const ROAD_NAMES: Record<LinkedRoad, string> = { hara: "الحارة", haram: "شارع الهرم", country: "الطريق الزراعي" };
/** Where the square lies, as a share of the lap. On the two long roads it is right at their start. */
const HOME: Record<LinkedRoad, number> = { hara: 0.77, haram: 0.05, country: 0.05 };

/** Half of the opening in the curb, in meters along the road. */
export const MOUTH = 6.5;
/** How far past the curb the next road begins. */
export const DEEP = 9;

/** The first straight place from home on that is clear of the service bays. */
export function placeJunction(road: LinkedRoad, length: number, yawAt: (s: number) => number, blocked: (s: number) => boolean) {
  const turn = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const from = length * HOME[road];
  for (let s = from; s < from + length * 0.3; s += 3) {
    if ([-16, -12, -8, -4, 0, 4, 8, 12].some((d) => blocked(s + d))) continue;
    if (turn(yawAt(s - 15), yawAt(s + 15)) > 0.12) continue;
    return Math.round(s);
  }
  return Math.round(from);
}

/** Which side of the square the vehicle has gone out of, if any. */
export function wayOut(gap: number, side: number, half: number): "left" | "right" | null {
  if (Math.abs(gap) > MOUTH || Math.abs(side) < half + DEEP) return null;
  return side > 0 ? "right" : "left";
}

/** Inside the opening the curb does not hold the vehicle. */
export const inMouth = (gap: number, wide = 0.9) => Math.abs(gap) < MOUTH - wide;

/** Keeps carts, riders and stops away from the square. */
export function nearJunction(s: number, junction: number, length: number, margin = 5) {
  const gap = ((((s - junction) % length) + length * 1.5) % length) - length / 2;
  return Math.abs(gap) < MOUTH + margin;
}

/** The side of `from` that leads to `to`. */
export function sideTo(from: string, to: string): "left" | "right" | null {
  if (!isLinked(from)) return null;
  const { left, right } = JUNCTIONS[from];
  return right === to ? "right" : left === to ? "left" : null;
}
