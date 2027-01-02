/** Cairo airport: one way round the terminal. A card at the first gate, departures, arrivals, and the gate out. */
export const KARTA = 15;
/** The driver stops this far before the arm, in meters to the middle of his vehicle. */
export const ARM_GAP = 3.4;
/** Seconds at the window of each gate. */
export const WINDOW = { in: 1.9, out: 0.8 } as const;

const PLACES = { gateIn: 0.058, departFrom: 0.14, departTo: 0.215, arriveFrom: 0.55, arriveTo: 0.65, gateOut: 0.765 } as const;
export const layAirport = (length: number) => Object.fromEntries(Object.entries(PLACES).map(([name, share]) => [name, Math.round(length * share)])) as Record<keyof typeof PLACES, number>;

const wrap = (s: number, length: number) => ((s % length) + length) % length;

/** People with suitcases stand in front of the arrivals hall only. The places keep the lap they are on. */
export const ARRIVING = 6;
const APART = 13;
export function arrivals(along: number, length: number, count: number): number[] {
  const { arriveFrom } = layAirport(length);
  const spots: number[] = [];
  for (let lap = Math.floor(along / length); spots.length < count; lap++)
    for (let k = 0; k < ARRIVING && spots.length < count; k++) {
      const s = lap * length + arriveFrom + k * APART;
      if (s > along + 14) spots.push(s);
    }
  return spots;
}
/** Travellers get out in front of the departures hall, `turn` picks the door. */
export function departure(along: number, length: number, turn: number) {
  const { departFrom, departTo } = layAirport(length);
  const door = departFrom + ((Math.abs(Math.trunc(turn)) % 4) / 3) * (departTo - departFrom);
  return along + wrap(door - along, length);
}

/** How fast a vehicle may still go this far before a closed arm, so it always stops in time. */
export const gatePace = (gap: number) => Math.max(0, (gap - ARM_GAP) * 1.5);

/** Meters of the longest trip to or from the airport. */
export const FLIGHT_TRIP = 2900;
/** One traveller of each landing goes right across the city, when the shift is long enough. */
export const FLIGHT_FAR = 5600;

export const AIRPORT_LINES = {
  card: "اتفضل الكارت، نوّرت المطار!",
  out: "الكارت تمام، مع السلامة!",
} as const;
export const AIRPORT_SPOKEN = Object.values(AIRPORT_LINES).map((text) => ({ voice: "man" as const, text }));
