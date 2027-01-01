/** Two things that happen on an open road: a police checkpoint, and a wedding on its way. */
export type Happening = "check" | "wedding";

/** Seconds of driving between one and the next. */
export const nextIn = (random: () => number = Math.random) => 75 + random() * 70;
/** They take turns, and start with either. */
export const followed = (last: Happening | ""): Happening => (last === "check" ? "wedding" : "check");

/** How far before the driver it is set up. */
export const AHEAD = 135;
/** Through the checkpoint no faster than this, in meters a second. That is 25 on the dial. */
export const CHECK_PACE = 7;
export const CHECK_FINE = 50;
export const CHECK_PAY = 8;
/** The barriers leave this much of the road free on each side of its middle. */
export const GATE = 2.6;

export function judgeCheck(speed: number, side: number): "clean" | "fast" | "crash" {
  if (Math.abs(side) > GATE - 0.4) return "crash";
  return speed > CHECK_PACE ? "fast" : "clean";
}

/** Horns to give the bride, and what her father pays for them. */
export const CHEERS = 3;
export const WEDDING_PAY = 45;
export const WEDDING_TIME = 50;
export const WEDDING_PACE = 5.2;
export const CONVOY = 3;

export const ROAD_SAID = {
  papers: "رخصك سليمة، اتفضل يا أسطى!",
  fast: "سرعتك عالية يا أسطى! خد المخالفة دي.",
  crash: "كسرت الحاجز يا أسطى! اركن على جنب.",
  wedding: "زمّر معانا يا أسطى، النهاردة فرحنا!",
  thanks: "تسلم يا أسطى، وعقبال عندك!",
} as const;
export const ROAD_SPOKEN = [
  { voice: "man" as const, text: ROAD_SAID.papers },
  { voice: "man" as const, text: ROAD_SAID.fast },
  { voice: "man" as const, text: ROAD_SAID.crash },
  { voice: "woman" as const, text: ROAD_SAID.wedding },
  { voice: "man" as const, text: ROAD_SAID.thanks },
];
