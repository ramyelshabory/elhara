/** A service strip sits on the course every 150 meters. */
export const STATION_GAP = 150;

export function stationMarks(length: number) {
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
