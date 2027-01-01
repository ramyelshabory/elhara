/** A service strip sits on the course every 150 meters. */
const STATION_GAP = 150;
/** The ring road has one before each of its six exits. */
const RING = { longer: 3000, exits: 6, first: 60 } as const;

/** A road outside the city names its own places, as shares of the lap. */
let own: readonly number[] | null = null;
export const setStations = (shares: readonly number[] | null) => void (own = shares);

export function stationMarks(length: number) {
  if (own) return own.map((share) => Math.round(share * length));
  if (length > RING.longer) return Array.from({ length: RING.exits }, (_, i) => RING.first + (i * length) / RING.exits);
  const marks: number[] = [];
  for (let s = 48; s < length - 24; s += STATION_GAP) marks.push(s);
  if (!marks.length && length > 60) marks.push(Math.min(48, Math.round(length * 0.4)));
  return marks;
}

/** Bays of one strip, in meters after the mark. */
export const BAY_OFFSETS = [0, 8, 16] as const;

/** True where a street cart would stand on a service bay. */
export function onServiceBay(s: number, length: number, margin = 5) {
  const last = BAY_OFFSETS[BAY_OFFSETS.length - 1]!;
  return stationMarks(length).some((mark) => s > mark - margin && s < mark + last + margin);
}

/** Index of the next bay in the driving direction. A bay just passed still counts. */
export function nextBay(along: number, bays: number[], length: number, grace = 6) {
  let index = -1;
  let best = Infinity;
  bays.forEach((s, i) => {
    let ahead = (((s - along) % length) + length) % length;
    if (ahead > length - grace) ahead = length - ahead;
    if (ahead < best) {
      best = ahead;
      index = i;
    }
  });
  return index;
}
