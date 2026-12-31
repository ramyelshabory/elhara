import type { RiderVoice } from "./rider-lines.ts";

/** Bargaining over the fare. The face and the first line tell a careful driver who is standing there. */
export type Temper = "soft" | "tight" | "proud";
export type Move = "agree" | "middle" | "firm";
export type Outcome = { price: number; end: "happy" | "mid" | "full" | "walk" };

export const HAGGLE_KEY = "hara-haggle";
/** One Egyptian rider in four. */
export const HAGGLE_SHARE = 0.25;

export const TEMPERS: Record<Temper, { face: string; bid: number }> = {
  soft: { face: "😊", bid: 0.8 },
  tight: { face: "🤨", bid: 0.7 },
  proud: { face: "😤", bid: 0.75 },
};

/** What each answer brings: the chance of a yes, and what is paid when it is not one. */
const RULES: Record<Temper, { middle: number; firm: number; else: "mid" | "walk" }> = {
  soft: { middle: 1, firm: 0.9, else: "mid" },
  tight: { middle: 1, firm: 0.4, else: "walk" },
  proud: { middle: 0.6, firm: 0.25, else: "walk" },
};

export function pickTemper(roll: number, kind: number): Temper | null {
  if (roll >= HAGGLE_SHARE) return null;
  return kind < 0.4 ? "soft" : kind < 0.75 ? "tight" : "proud";
}

export function haggleOver(ask: number, temper: Temper) {
  const bid = Math.max(1, Math.min(ask - 2, Math.round(ask * TEMPERS[temper].bid)));
  return { ask, bid, middle: Math.round((ask + bid) / 2) };
}

export function settleHaggle(ask: number, temper: Temper, move: Move, roll: number): Outcome {
  const { bid, middle } = haggleOver(ask, temper);
  if (move === "agree") return { price: bid, end: "happy" };
  const rule = RULES[temper];
  if (roll < rule[move]) return move === "middle" ? { price: middle, end: "mid" } : { price: ask, end: "full" };
  return rule.else === "mid" ? { price: middle, end: "mid" } : { price: 0, end: "walk" };
}

/** How the deal leaves the rider feeling when the trip starts. */
export const DEAL_MOOD: Record<Outcome["end"], number> = { happy: 12, mid: 4, full: -8, walk: 0 };

type Said = Temper | Outcome["end"];
export const HAGGLE_RIDER: Record<Said, Record<"man" | "woman", readonly string[]>> = {
  soft: {
    man: ["غالية شوية يا أسطى، ينفع أقل؟", "طب مفيش خصم للحلوين؟"],
    woman: ["غالية شوية يا أسطى، ينفع أقل؟", "طب مفيش خصم للحلوين؟"],
  },
  tight: {
    man: ["إيه ده كله؟ ده أنا رايح آخر الشارع!", "المرتب لسه ما نزلش يا أسطى!"],
    woman: ["إيه ده كله؟ ده أنا رايحة آخر الشارع!", "المرتب لسه ما نزلش يا أسطى!"],
  },
  proud: {
    man: ["كتير أوي! غيرك بياخد أقل!", "ده آخر كلام عندي، ومش هزوّد!"],
    woman: ["كتير أوي! غيرك بياخد أقل!", "ده آخر كلام عندي، ومش هزوّد!"],
  },
  happy: {
    man: ["أهو كده الكلام، تسلم إيدك!", "جدع يا أسطى، من النهارده زبونك!"],
    woman: ["أهو كده الكلام، تسلم إيدك!", "ذوق يا أسطى، من النهارده زبونتك!"],
  },
  mid: {
    man: ["ماشي، نقسم البلد نصين!", "خلاص، عشان خاطر ضحكتك بس!"],
    woman: ["ماشي، نقسم البلد نصين!", "خلاص، عشان خاطر ضحكتك بس!"],
  },
  full: {
    man: ["غلبتني يا أسطى، يلا بينا!", "ماشي، بس بالسعر ده تغنّيلي!"],
    woman: ["غلبتني يا أسطى، يلا بينا!", "ماشي، بس بالسعر ده تغنّيلي!"],
  },
  walk: {
    man: ["لأ يا عم، هاخدها مشي وأخس!", "خلاص، المشي رياضة!"],
    woman: ["لأ يا عم، هاخدها مشي وأخس!", "خلاص، المشي رياضة!"],
  },
};

export const HAGGLE_DRIVER: Record<Move, readonly string[]> = {
  agree: ["ماشي، عشان الوش السمح ده!", "خلاص يا باشا، يلا بينا!"],
  middle: ["لا عليك ولا عليا، في النص!", "نتقابل في نص السكة!"],
  firm: ["العدّة غالية يا باشا، ده آخر كلام!", "ده سعر الحبايب بس!"],
};

const turn = <T>(list: readonly T[], salt: number) => list[Math.abs(Math.trunc(salt)) % list.length]!;
export const riderSays = (what: Said, voice: RiderVoice, salt: number) => turn(HAGGLE_RIDER[what][voice === "woman" ? "woman" : "man"], salt);
export const driverSays = (move: Move, salt: number) => turn(HAGGLE_DRIVER[move], salt);

/** Everything here that needs a recording. */
export const HAGGLE_SPOKEN = (["man", "woman"] as const).flatMap((voice) =>
  [...Object.values(HAGGLE_RIDER).flatMap((said) => said[voice]), ...Object.values(HAGGLE_DRIVER).flat()].map((text) => ({ voice, text })),
);
