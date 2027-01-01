/** Traffic lights, in meters along the street and seconds of the shift. */
export type Light = "go" | "slow" | "stop";
export const GO = 15;
export const SLOW = 2;
export const STOP = 9;
const CYCLE = GO + SLOW + STOP;
/** The line to stop behind is this far before the light, and the side street is just past it. */
export const LINE_BACK = 5;
export const CROSS = { from: 1, to: 10 } as const;
export const RED_FINE = 40;
export const CLEAN_STOP = 5;
/** Trips get this much more time where there are lights and crowds. */
export const JAM_CLOCK = 1.45;

/** Straight places away from the service bays, at least `gap` meters apart. */
export function placeSignals(length: number, yawAt: (s: number) => number, blocked: (s: number) => boolean, gap = 105): number[] {
  const turn = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const out: number[] = [];
  for (let s = 40; s < length - 30; s += 3) {
    if (out.length && s - out[out.length - 1]! < gap) continue;
    if ([-8, -4, 0, 4, 8, 12].some((d) => blocked(s + d))) continue;
    if (turn(yawAt(s - 9), yawAt(s + 15)) > 0.1) continue;
    out.push(s);
  }
  return out;
}

/** Neighbouring lights are out of step, so a whole street is never red together. */
export function lightAt(index: number, time: number): { light: Light; left: number } {
  const t = (((time + index * 10) % CYCLE) + CYCLE) % CYCLE;
  if (t < GO) return { light: "go", left: GO - t };
  if (t < GO + SLOW) return { light: "slow", left: GO + SLOW - t };
  return { light: "stop", left: CYCLE - t };
}

/** The speed a careful driver has this far before the line. Past the line he drives on. */
export function paceToLine(gap: number, light: Light, pace: number) {
  if (light === "go" || gap < -0.5 || gap > 22) return pace;
  // Too close to stop on yellow.
  if (light === "slow" && gap < 4) return pace;
  return Math.min(pace, Math.max(0, (gap - 0.4) * 0.8));
}

/** Keeps the crossing and the side street free of carts, riders and stops. */
export const nearSignal = (s: number, signals: readonly number[], length: number, before = 9, after = 13) =>
  signals.some((light) => {
    const gap = ((((s - light) % length) + length * 1.5) % length) - length / 2;
    return gap > -before && gap < after;
  });

type Who = "man" | "woman";
export const SIGNAL_LINES: Record<"red" | "jam" | "suv", Record<Who, readonly string[]>> = {
  red: { man: ["الإشارة حمرا يا أسطى! إنت مستعجل على إيه؟"], woman: ["الإشارة حمرا يا أسطى! إنت مستعجل على إيه؟"] },
  jam: { man: ["إيه الزحمة دي؟ هي مصر كلها نازلة العتبة؟", "لو كنت مشيت كنت وصلت!"], woman: ["إيه الزحمة دي؟ هي مصر كلها نازلة العتبة؟", "لو كنت مشيت كنت وصلت!"] },
  suv: { man: ["إيه الفخامة دي؟ أنا كده هتأخر بمزاجي!", "عربية عالية والنفسية أعلى!"], woman: ["إيه الفخامة دي؟ أنا كده هتأخر بمزاجي!", "عربية عالية والنفسية أعلى!"] },
};
export const OFFICER = "كسرت الإشارة يا أسطى؟ خد المخالفة دي!";
export const SIGNAL_SPOKEN = [
  ...(["man", "woman"] as const).flatMap((voice) => Object.values(SIGNAL_LINES).flatMap((set) => set[voice].map((text) => ({ voice, text })))),
  { voice: "man" as const, text: OFFICER },
];
