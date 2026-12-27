export type Push = { along: number; side: number };

/**
 * Two boxes on the road. `along` and `side` go from the traffic car to the player.
 * Returns how far to move the player to get out, or null when they do not touch.
 */
export function boxPush(along: number, side: number, reachAlong: number, reachSide: number): Push | null {
  const deepAlong = reachAlong - Math.abs(along);
  const deepSide = reachSide - Math.abs(side);
  if (deepAlong <= 0 || deepSide <= 0) return null;
  if (deepSide < deepAlong) return { along: 0, side: (side < 0 ? -1 : 1) * deepSide };
  return { along: (along < 0 ? -1 : 1) * deepAlong, side: 0 };
}

/** Clear air between the two boxes. Zero while they touch. */
export function boxGap(along: number, side: number, reachAlong: number, reachSide: number) {
  return Math.hypot(Math.max(0, Math.abs(along) - reachAlong), Math.max(0, Math.abs(side) - reachSide));
}

/** Meters ahead on a looped course, between minus half a lap and plus half a lap. */
export function loopGap(from: number, to: number, length: number) {
  const len = Math.max(1, length);
  let gap = (((to - from) % len) + len) % len;
  if (gap > len / 2) gap -= len;
  return gap;
}
