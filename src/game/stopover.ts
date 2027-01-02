import type { RiderVoice } from "./rider-lines.ts";

/** A rider on a longer trip sometimes wants something on the way. Every stop puts a little on the fare. */
export const STOP_TRIP = 150;
/** Fares with a wish on the way, of those long enough for one. */
const SHARE = 0.45;
/** Of the visitors who want something, this many want the bazaar. */
const BAZAAR_SHARE = 0.65;

export type StopKind = "food" | "coffee" | "chemist" | "market" | "sweets" | "bazaar";
type Stop = {
  icon: string;
  /** Over the door, and on the screen. */
  title: string;
  good: string;
  color: number;
  /** What it puts on the fare. */
  pays: number;
  /** The driver goes and gets it, the rider goes alone, or both of them. */
  goes: "driver" | "rider" | "both";
  front: "kitchen" | "shop" | "bazaar";
};
export const STOPS: Record<StopKind, Stop> = {
  food: { icon: "🥪", title: "ساندوتشات الناصية", good: "ساندوتش", color: 0xd8301c, pays: 20, goes: "driver", front: "kitchen" },
  coffee: { icon: "☕", title: "قهوة ع الماشي", good: "قهوة", color: 0x8c5a3c, pays: 15, goes: "driver", front: "kitchen" },
  chemist: { icon: "💊", title: "صيدلية", good: "دوا", color: 0x2f8f5b, pays: 15, goes: "rider", front: "shop" },
  market: { icon: "🛒", title: "سوبر ماركت", good: "مشتريات", color: 0x2a6aa3, pays: 15, goes: "rider", front: "shop" },
  sweets: { icon: "🍰", title: "حلواني الفرح", good: "حلويات", color: 0xd8347f, pays: 20, goes: "rider", front: "shop" },
  bazaar: { icon: "🎁", title: "بازار الفراعنة", good: "هدايا", color: 0xe0a81c, pays: 45, goes: "both", front: "bazaar" },
};
const LOCAL: readonly StopKind[] = ["food", "chemist", "coffee", "market", "sweets"];

/** What this rider will ask for, if anything. The rolls are between 0 and 1. */
export function wishOf(trip: { meters: number; haul?: boolean; visitor: boolean }, roll: number, kind: number): StopKind | null {
  if (trip.haul || trip.meters <= STOP_TRIP || roll >= SHARE) return null;
  if (trip.visitor) return kind < BAZAAR_SHARE ? "bazaar" : kind < 0.85 ? "coffee" : "food";
  return LOCAL[Math.min(LOCAL.length - 1, Math.floor(kind * LOCAL.length))]!;
}

/** Roads where no shop opens on the curb. */
const BARE = ["ring", "azhar", "desert", "airport", "ezba"];
export const shopsOn = (road: string) => !BARE.includes(road);
/** The stop is far enough ahead to brake for, and well before the place to get off. */
export const STOP_AHEAD = 55;
const CLEAR = 34;
export const roomForStop = (along: number, end: number) => end - along > STOP_AHEAD + CLEAR;
export const stopFits = (s: number, end: number) => end - s >= CLEAR;
/** Past this the shop is behind them, and the rider lets it go. */
export const MISSED = 15;
/** Seconds that the rider gives him for it. */
export const STOP_TIME = 14;

/** The film at the bazaar, in seconds from its start: they walk in, shake hands, choose, and walk back. */
export const FILM = { long: 8, greet: 1.5, choose: 3.5, leave: 6.1 } as const;
export type Shot = "walk" | "greet" | "choose" | "leave";
export const shotAt = (t: number): Shot => (t < FILM.greet ? "walk" : t < FILM.choose ? "greet" : t < FILM.leave ? "choose" : "leave");

type Said = { man: string; woman: string };
const same = (text: string): Said => ({ man: text, woman: text });
export const STOP_LINES: Record<StopKind, Said> = {
  food: { man: "هاتلي ساندوتش من هنا يا أسطى، جعان أوي!", woman: "هاتلي ساندوتش من هنا يا أسطى، جعانة أوي!" },
  coffee: same("هاتلي قهوة من هنا يا أسطى، دماغي مصدعة!"),
  chemist: same("أقف عند الصيدلية دقيقة، وهزوّد الأجرة!"),
  market: same("أقف عند السوبر ماركت، هجيب حاجة وأرجعلك!"),
  sweets: same("أقف عند الحلواني، مينفعش أدخل وإيدي فاضية!"),
  bazaar: same("ممكن نقف عند البازار؟ عايزين هدايا!"),
};
export const STOP_ENGLISH = { bazaar: "Can we stop at the bazaar? I need some gifts!", coffee: "Can you get me a coffee, please?", food: "Can you get me a sandwich, please?", thanks: "Perfect! Thank you, my friend!", missed: "Oh no, we missed it! Never mind." } as const;
export const STOP_THANKS = same("تسلم إيدك يا أسطى، وحسابك عندي زاد!");
export const STOP_MISSED = same("فات المحل يا أسطى! خلاص، كمّل.");
export const BAZAAR_TALK = { driver: { man: "إزيك يا معلم؟ جايبلك ضيف غالي!", woman: "إزيك يا معلم؟ جايبالك ضيف غالي!" }, owner: "أهلاً أهلاً! نوّرت البازار يا باشا!", bye: "مع السلامة! وابقى هات الحبايب كلهم!" } as const;

/** The words of this rider. Visitors from far away ask in English. */
export function stopSays(what: StopKind | "thanks" | "missed", voice: RiderVoice, english: boolean) {
  if (english && what in STOP_ENGLISH) return STOP_ENGLISH[what as keyof typeof STOP_ENGLISH];
  const line = what === "thanks" ? STOP_THANKS : what === "missed" ? STOP_MISSED : STOP_LINES[what];
  return line[voice === "woman" ? "woman" : "man"];
}
export const STOP_SPOKEN = [
  ...[...Object.values(STOP_LINES), STOP_THANKS, STOP_MISSED].flatMap((line) => (["man", "woman"] as const).map((voice) => ({ voice, text: line[voice] }))),
  ...Object.values(STOP_ENGLISH).flatMap((text) => (["man", "woman"] as const).map((voice) => ({ voice, text }))),
  ...(["man", "woman"] as const).map((voice) => ({ voice, text: BAZAAR_TALK.driver[voice] })),
  ...[BAZAAR_TALK.owner, BAZAAR_TALK.bye].map((text) => ({ voice: "man" as const, text })),
];
