/** The neighbourhood bus line: ten seats, many stops, and everyone gets off somewhere else. */
export const SEATS = 10;
export const STOP_HALF = { long: 3.3, wide: 1.5 } as const;
/** Seconds one person needs at the door. */
export const STEP_TIME = 0.55;
const WAITING_MAX = 4;

export const STOP_NAMES = [
  { name: "الموقف", color: 0xe0503c },
  { name: "القهوة", color: 0xe07a32 },
  { name: "البقالة", color: 0x3d9a4a },
  { name: "الصيدلية", color: 0xe4378b },
  { name: "الجامع", color: 0x2f7fd0 },
  { name: "المدرسة", color: 0xf2c14e },
  { name: "الورشة", color: 0x8b5cc8 },
  { name: "السوق", color: 0x25a5a0 },
] as const;

export type BusPerson = { id: number; to: number; fare: number; woman: boolean; seat?: number };
type BusStop = { s: number; name: string; color: number; waiting: BusPerson[] };
export type BusLine = { stops: BusStop[]; riders: BusPerson[]; length: number; nextId: number; untilNext: number };
type Dice = () => number;

/** Spreads the stops along the loop and slides each one off anything that is in its way. */
export function layStops(length: number, blocked: (s: number) => boolean): number[] {
  const wrap = (s: number) => ((s % length) + length) % length;
  const laid: number[] = [];
  const crowded = (s: number) => laid.some((other) => Math.min(wrap(s - other), wrap(other - s)) < 12);
  return STOP_NAMES.map((_, index) => {
    const home = ((index + 0.5) * length) / STOP_NAMES.length;
    for (let step = 0; step < length; step++) {
      const s = wrap(home + (step % 2 ? 1 : -1) * Math.ceil(step / 2) * 2);
      if (blocked(s) || crowded(s)) continue;
      laid.push(s);
      return s;
    }
    return wrap(home);
  }).sort((a, b) => a - b);
}

export function busFare(from: number, to: number, length: number) {
  const meters = (((to - from) % length) + length) % length;
  return 8 + Math.round(meters / 18);
}

function newPerson(line: BusLine, at: number, dice: Dice): BusPerson {
  // Never their own stop, and never the one just behind, which would be a full lap.
  // On the ring road the stops are half a kilometer apart, so it is one or two of them.
  const hop = 1 + Math.floor(dice() * (line.length > 3000 ? 2 : line.stops.length - 2));
  const to = (at + hop) % line.stops.length;
  return { id: line.nextId++, to, fare: busFare(line.stops[at]!.s, line.stops[to]!.s, line.length), woman: dice() < 0.5 };
}

export function newLine(places: number[], length: number, dice: Dice = Math.random, names?: readonly string[]): BusLine {
  const line: BusLine = { stops: places.map((s, i) => ({ s, name: names?.[i] ?? STOP_NAMES[i]!.name, color: STOP_NAMES[i]!.color, waiting: [] })), riders: [], length, nextId: 1, untilNext: 3 };
  line.stops.forEach((stop, i) => {
    const people = 1 + Math.floor(dice() * 3);
    for (let k = 0; k < people; k++) stop.waiting.push(newPerson(line, i, dice));
  });
  return line;
}

/** New people keep coming to the stops while the bus drives around. */
export function passTime(line: BusLine, dt: number, dice: Dice = Math.random) {
  line.untilNext -= dt;
  if (line.untilNext > 0) return;
  line.untilNext = 2.6 + dice() * 3;
  const open = line.stops.map((stop, i) => ({ stop, i })).filter((entry) => entry.stop.waiting.length < WAITING_MAX);
  const pick = open[Math.floor(dice() * open.length)];
  if (pick) pick.stop.waiting.push(newPerson(line, pick.i, dice));
}

export type DoorMove = { way: "off" | "on"; person: BusPerson; seat: number };

/** One person through the door. Those getting off always go first and free their seats. */
export function throughDoor(line: BusLine, at: number): DoorMove | null {
  const leaving = line.riders.findIndex((person) => person.to === at);
  if (leaving >= 0) {
    const [person] = line.riders.splice(leaving, 1);
    return { way: "off", person: person!, seat: person!.seat ?? leaving };
  }
  if (line.riders.length >= SEATS) return null;
  const person = line.stops[at]!.waiting.shift();
  if (!person) return null;
  const taken = new Set(line.riders.map((rider) => rider.seat));
  person.seat = 0;
  while (taken.has(person.seat)) person.seat += 1;
  line.riders.push(person);
  return { way: "on", person, seat: person.seat };
}

export const leavingAt = (line: BusLine, at: number) => line.riders.filter((person) => person.to === at).length;
export const busyStop = (line: BusLine, at: number) => leavingAt(line, at) > 0 || (line.riders.length < SEATS && line.stops[at]!.waiting.length > 0);

/** The closest stop ahead that is worth stopping at. */
export function nextStop(line: BusLine, along: number): number {
  let best = -1;
  let bestGap = Infinity;
  line.stops.forEach((stop, i) => {
    if (!busyStop(line, i)) return;
    const gap = (((stop.s - along + STOP_HALF.long) % line.length) + line.length) % line.length;
    if (gap < bestGap) {
      bestGap = gap;
      best = i;
    }
  });
  return best;
}
