import type { RideAccountKey } from "./profile.ts";

/** El-Azhar tunnel: one tube out of downtown to Salah Salem, and another one back beside it. */
export const TUBE = 350;
/** Open road before each tube, in meters after the start of its half of the lap. */
const PORCH = 48;
/** How far from a portal the daylight still reaches. */
const FADE = 24;
/** Inner half width past the curb, where the wall begins, and the height of the vault. */
export const WALL = 1.15;
export const SPRING = 3;
export const VAULT = 6.3;
/** One pair of lamps on the vault. */
export const LAMP_GAP = 12;

export type Tube = { from: number; to: number };
/** The two halves of the lap are the same, turned round. */
export const layTubes = (length: number): Tube[] => [0, length / 2].map((half) => ({ from: half + PORCH, to: half + PORCH + TUBE }));

const wrap = (s: number, length: number) => ((s % length) + length) % length;
/** 0 in the open, 1 deep inside, and between them near the portals. */
export function gloomAt(s: number, tubes: readonly Tube[], length: number) {
  const at = wrap(s, length);
  let most = 0;
  for (const { from, to } of tubes) most = Math.max(most, Math.min(1, (at - from + 3) / FADE, (to + 3 - at) / FADE));
  return Math.max(0, most);
}
/** The same place, or the first one past the portal when nobody may stop here. Keeps the lap it is on. */
export function pastTube(s: number, tubes: readonly Tube[], length: number, before = 12, after = 14) {
  const at = wrap(s, length);
  const tube = tubes.find(({ from, to }) => at > from - before && at < to + after);
  return tube ? s - at + tube.to + after : s;
}

/** Buses are sent round by the streets above. */
const BARRED: readonly RideAccountKey[] = ["bus", "micro"];
export const fitsTunnel = (ride: RideAccountKey) => !BARRED.includes(ride);
