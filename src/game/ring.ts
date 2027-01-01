import { EXITS, type LinkedRoad } from "./junction.ts";
import { BAY_OFFSETS, stationMarks } from "./pits.ts";

/** Petrol and wear on the ring road, where nobody brakes at every corner. */
export const RING_SAVING = 0.35;
/** Cars around the player on the ring road, and on a phone that struggles. */
export const RING_CARS = { full: 13, light: 8 } as const;
/** Meters a second in each of the five lanes between the two at the curbs, from the left to the right. */
const PACE = [17, 15, 13, 11, 9.2] as const;
export const ringPace = (lane: number, turn: number) => PACE[Math.min(PACE.length - 1, Math.max(0, lane))]! + ((turn * 7) % 5) * 0.3 - 0.6;

/** After the bays of each station there is a place where riders wait, and after it the exit. */
const WAIT = { from: BAY_OFFSETS[BAY_OFFSETS.length - 1]! + 9, gap: 6.5, places: 5 } as const;

/** Whoever gets off on the ring road does it before the station, so the next customers are right ahead. */
export const SET_DOWN = -14;
/** Others wait where the cars from the town come up, a little past the exit. */
const RAMP = 118;

/** Where the next customers stand, counted from here on, and which exit is the first one ahead of each. */
export function waiting(along: number, length: number, count: number): Array<{ s: number; exit: number }> {
  const marks = stationMarks(length);
  const lap = Math.floor(along / length);
  const spots: Array<{ s: number; exit: number }> = [];
  for (let round = lap; spots.length < count && round < lap + 3; round++)
    marks.forEach((mark, exit) => {
      for (const [from, ahead] of [[WAIT.from, exit], [RAMP, (exit + 1) % marks.length]] as const)
        for (let k = 0; k < WAIT.places; k++) {
          const s = round * length + mark + from + k * WAIT.gap;
          if (s > along + 14 && spots.length < count) spots.push({ s, exit: ahead });
        }
    });
  return spots;
}

/** Meters of the longest trip over several roads: about two and a half minutes of a shift of ten. */
export const LONGEST = 1450;

export type RingTrip = { exit: number; /** Off the ring, or a stop in the lay-by of that exit. */ road: LinkedRoad | null };
/** Nobody asks for more than two exits ahead: the ring runs one way, and back is a whole lap. */
export function ringTrip(exit: number, turn: number): RingTrip {
  const [on, off] = ([[1, true], [1, false], [0, true], [2, true], [2, false], [1, true]] as const)[Math.abs(Math.trunc(turn)) % 6]!;
  const to = (exit + on) % EXITS.length;
  return { exit: to, road: off ? EXITS[to]! : null };
}

/** From a road next to the ring: the next exit after his own, or the one after it. */
export const beyond = (from: string, turn: number): LinkedRoad | null => {
  const at = (EXITS as readonly string[]).indexOf(from);
  return at < 0 ? null : EXITS[(at + 1 + (Math.abs(Math.trunc(turn)) % 2)) % EXITS.length]!;
};

/** Meters the ring is driven between two exits. */
export const ringLeg = (from: string, to: string, length: number) => {
  const [a, b] = [from, to].map((road) => (EXITS as readonly string[]).indexOf(road));
  return Math.round(((((b! - a!) % EXITS.length) + EXITS.length) % EXITS.length) * (length / EXITS.length));
};
