import type { RiderVoice } from "./rider-lines.ts";

/** The microbus: no stops at all. People wave from anywhere, and call out when they want to get off. */
export const MICRO_SEATS = 12;
const PEOPLE_APART = 16;
/** Places with a hand in the air: more of them on a long street. */
/** On a very long road people call out along the next stretch, not half an hour away. */
const STRETCH = 1300;
const placesOn = (length: number) => Math.max(8, Math.min(18, Math.round(length / 45)));
/** Metres before their place when a rider calls out, and the stretch where stopping suits them. */
export const CALL_AT = 38;
const OFF_FROM = 12;
export const OFF_PAST = -14;
/** How close along the road the door must be to someone waving. */
export const HAIL_REACH = 5;
const COLORS = [0xe0503c, 0xe07a32, 0x3d9a4a, 0xe4378b, 0x2f7fd0, 0xf2c14e, 0x8b5cc8, 0x25a5a0] as const;

type Hail = { id: number; s: number; woman: boolean; color: number };
export type MicroRider = { id: number; woman: boolean; color: number; seat: number; /** Metres to where they get off. */ left: number; fare: number; called: boolean; missed: boolean };
export type Micro = { riders: MicroRider[]; hails: Hail[]; length: number; nextId: number; until: number };
type Dice = () => number;
type Free = (s: number) => boolean;

const wrap = (s: number, length: number) => ((s % length) + length) % length;
/** Metres from `along` forward to `s`, negative just after passing it. */
export function ahead(s: number, along: number, length: number) {
  const gap = wrap(s - along, length);
  return gap > length / 2 ? gap - length : gap;
}

function addHail(line: Micro, along: number, near: number, free: Free, dice: Dice) {
  for (let attempt = 0; attempt < 12; attempt++) {
    const s = wrap(along + near + dice() * Math.max(20, Math.min(line.length, STRETCH) - near - 24), line.length);
    if (!free(s) || line.hails.some((hail) => Math.abs(ahead(hail.s, s, line.length)) < PEOPLE_APART)) continue;
    // Friends, a family, or one alone, side by side.
    const party = dice() < 0.45 ? 1 : dice() < 0.65 ? 2 : 3;
    for (let k = 0; k < party; k++) {
      const id = line.nextId++;
      line.hails.push({ id, s: wrap(s + k * 0.75, line.length), woman: dice() < 0.5, color: COLORS[id % COLORS.length]! });
    }
    return;
  }
}

export function newMicro(length: number, along: number, free: Free, dice: Dice = Math.random): Micro {
  const line: Micro = { riders: [], hails: [], length, nextId: 1, until: 2 };
  for (let i = 0; i < placesOn(length); i++) addHail(line, along, 16, free, dice);
  return line;
}

/** Someone new comes out to the street every few seconds, far enough ahead not to pop up in front of the glass. */
export function waitForMicro(line: Micro, dt: number, along: number, free: Free, dice: Dice = Math.random) {
  line.until -= dt;
  if (line.until > 0) return;
  line.until = 2.2 + dice() * 2.4;
  if (line.hails.length < placesOn(line.length) * 1.7) addHail(line, along, 55, free, dice);
}

export const microFare = (meters: number) => 14 + Math.round(meters / 8);

/** Rolls the road under the riders. Tells who has just called out, and who has just been carried past. */
export function rollOn(line: Micro, meters: number): { calls: MicroRider[]; missed: MicroRider[] } {
  const calls: MicroRider[] = [];
  const missed: MicroRider[] = [];
  for (const rider of line.riders) {
    rider.left -= Math.max(0, meters);
    if (!rider.called && rider.left <= CALL_AT) {
      rider.called = true;
      calls.push(rider);
    }
    if (!rider.missed && rider.left < OFF_PAST) {
      rider.missed = true;
      missed.push(rider);
    }
  }
  return { calls, missed };
}

export const wantOff = (line: Micro) => line.riders.filter((rider) => rider.left <= OFF_FROM);
export const wantOn = (line: Micro, along: number) =>
  line.riders.length >= MICRO_SEATS ? undefined : line.hails.find((hail) => Math.abs(ahead(hail.s, along, line.length)) <= HAIL_REACH);

export type MicroMove = { way: "off"; rider: MicroRider; pay: number } | { way: "on"; rider: MicroRider; from: Hail };

/** One person through the door, those getting off first. Whoever was carried past pays half. */
export function microDoor(line: Micro, along: number, dice: Dice = Math.random): MicroMove | null {
  const [leaver] = wantOff(line);
  if (leaver) {
    line.riders.splice(line.riders.indexOf(leaver), 1);
    return { way: "off", rider: leaver, pay: leaver.missed ? Math.round(leaver.fare / 2) : leaver.fare };
  }
  const hail = wantOn(line, along);
  if (!hail) return null;
  line.hails.splice(line.hails.indexOf(hail), 1);
  const taken = new Set(line.riders.map((rider) => rider.seat));
  let seat = 0;
  while (taken.has(seat)) seat += 1;
  const far = 75 + Math.round(dice() * 170);
  const rider: MicroRider = { id: hail.id, woman: hail.woman, color: hail.color, seat, left: far, fare: microFare(far), called: false, missed: false };
  line.riders.push(rider);
  return { way: "on", rider, from: hail };
}

export type Goal = { s: number; way: "off" | "on"; color: number };
/** Where to go next: whoever has called out comes first, then the nearest person waving. */
export function microGoal(line: Micro, along: number): Goal | null {
  const calling = line.riders.filter((rider) => rider.called).sort((a, b) => a.left - b.left)[0];
  if (calling) return { s: wrap(along + Math.max(0, calling.left), line.length), way: "off", color: calling.color };
  if (line.riders.length >= MICRO_SEATS) return null;
  const next = line.hails.map((hail) => ({ hail, gap: wrap(hail.s - along + HAIL_REACH, line.length) })).sort((a, b) => a.gap - b.gap)[0];
  return next ? { s: next.hail.s, way: "on", color: next.hail.color } : null;
}

export const MICRO_LINES = {
  shout: ["رايحين يا أساتذة، رايحين!", "فاضل كرسيين ونطلع!", "اتنين ورا كمان يا حضرات!", "اركب، السكة سالكة!"],
  full: ["كامل العدد، اطلع يا أسطى!"],
  money: ["الأجرة يا حضرات، والفكة جميلة!", "اللي ما دفعش يبتسم!"],
  go: ["اطلع يا أسطى، تمام!"],
} as const;
export const MICRO_RIDER_LINES: Record<"call" | "missed" | "board" | "thanks", Record<"man" | "woman", readonly string[]>> = {
  call: { man: ["على جنب يا أسطى", "نزّلني عند الكشك ده!", "هنا تمام يا أسطى!"], woman: ["على جنب لو سمحت يا أسطى", "نزّلني عند الكشك ده!", "هنا تمام يا أسطى!"] },
  missed: { man: ["يا أسطى عدّيتني!", "أنا نازل من بدري!"], woman: ["يا أسطى عدّيتني!", "أنا نازلة من بدري!"] },
  board: { man: ["لحقتك بالعافية!", "فيه مكان ولا على السلم؟"], woman: ["لحقتك بالعافية!", "فيه مكان جنب الشباك؟"] },
  thanks: { man: ["تسلم يا أسطى!"], woman: ["تسلم يا أسطى!"] },
};
const turn = (list: readonly string[], salt: number) => list[Math.abs(Math.trunc(salt)) % list.length]!;
export const callerSays = (what: keyof typeof MICRO_LINES, salt: number) => turn(MICRO_LINES[what], salt);
export const microSays = (what: keyof typeof MICRO_RIDER_LINES, woman: boolean, salt: number) => turn(MICRO_RIDER_LINES[what][woman ? "woman" : "man"], salt);
export const MICRO_SPOKEN: Array<{ voice: RiderVoice; text: string }> = [
  ...Object.values(MICRO_LINES).flat().map((text) => ({ voice: "man" as const, text })),
  ...(["man", "woman"] as const).flatMap((voice) => Object.values(MICRO_RIDER_LINES).flatMap((said) => said[voice].map((text) => ({ voice, text })))),
];
