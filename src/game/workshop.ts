import { HORNS } from "./horns.ts";
import type { RiderType } from "./rider-mood.ts";

export type PartId = "engine" | "tyres" | "brakes" | "tank" | "seat" | "lights" | "speaker";
export type Parts = Record<PartId, number>;

type Step = { name: string; note: string; price: number };
export type PartCard = { id: PartId; icon: string; title: string; group: "power" | "style"; steps: Step[] };

/** The first step is what the tuk comes with. */
export const PARTS: PartCard[] = [
  { id: "engine", icon: "⚙️", title: "المكنة", group: "power", steps: [
    { name: "ستوك", note: "على قد حالها", price: 0 },
    { name: "٢٠٠ سي سي", note: "أسرع ٨٪", price: 900 },
    { name: "٢٥٠ تربو", note: "أسرع ١٦٪ وتطلع المطبات", price: 2800 },
  ] },
  { id: "tyres", icon: "⭕", title: "الكاوتش", group: "power", steps: [
    { name: "بلدي", note: "بيتاكل بسرعة", price: 0 },
    { name: "تيوبلس", note: "ثبات أحسن وعمر أطول", price: 450 },
    { name: "رياضي عريض", note: "ماسك في الغرز", price: 1400 },
  ] },
  { id: "brakes", icon: "🛑", title: "العفشة والفرامل", group: "power", steps: [
    { name: "عادي", note: "الزبون بيترج", price: 0 },
    { name: "مساعدين غاز", note: "الزبون مرتاح أكتر", price: 550 },
    { name: "فرامل ABS", note: "وقوف أسرع من غير رجة", price: 1700 },
  ] },
  { id: "tank", icon: "⛽", title: "التانك والنيترو", group: "power", steps: [
    { name: "تانك صغير", note: "بنزينة كل شوية", price: 0 },
    { name: "تانك كبير", note: "يكفي مشاوير أكتر", price: 500 },
    { name: "نيترو مزدوج", note: "النيترو يشحن أسرع", price: 1500 },
  ] },
  { id: "seat", icon: "💺", title: "الفرش", group: "style", steps: [
    { name: "قماش", note: "بسيط", price: 0 },
    { name: "جلد فخم", note: "بقشيش أعلى ٨٪", price: 400 },
    { name: "كابتونيه ومروحة", note: "بقشيش أعلى ١٥٪", price: 1500 },
  ] },
  { id: "lights", icon: "💡", title: "الإضاءة", group: "style", steps: [
    { name: "كشاف عادي", note: "على القد", price: 0 },
    { name: "زينون", note: "أجرة الليل أعلى ١٠٪", price: 450 },
    { name: "ليد تحت التوك", note: "أجرة الليل أعلى ٢٠٪", price: 1300 },
  ] },
  { id: "speaker", icon: "🔊", title: "السماعات", group: "style", steps: [
    { name: "كاسيت", note: "صوت هادي", price: 0 },
    { name: "بازوكا", note: "الشباب بقشيشهم دبل، والكبار يتضايقوا", price: 800 },
  ] },
];

export const PAINTS = [
  { id: "", name: "لونه الأصلي", color: 0, price: 0 },
  { id: "red", name: "أحمر ميتاليك", color: 0xb3121d, price: 250 },
  { id: "blue", name: "أزرق ميتاليك", color: 0x1240b8, price: 250 },
  { id: "green", name: "أخضر ميتاليك", color: 0x0f7a43, price: 250 },
  { id: "black", name: "أسود لامع", color: 0x15161a, price: 350 },
] as const;

export const STICKERS = [
  { id: "", text: "", price: 0 },
  { id: "nour", text: "ماشي بالبركة", price: 60 },
  { id: "embaba", text: "الحلوة من إمبابة", price: 60 },
  { id: "hasood", text: "عين الحسود", price: 60 },
  /** The owner writes this one himself. */
  { id: "own", text: "اكتب جملتك", price: 120 },
] as const;

export type Workshop = {
  parts: Parts;
  paint: string;
  sticker: string;
  /** The horn on every ride. Empty is the one it came with. */
  horn: string;
  /** The words on the back, when the owner wrote them himself. */
  words: string;
  /** Bought looks stay bought. */
  looks: string[];
  /** 100 is new, 0 is flat. */
  tyres: number;
  /** Trips since the last oil change. */
  oil: number;
};

export const WORDS_MAX = 18;
/** One short line, without anything that could break the page or the sign. */
export const cleanWords = (text: unknown) => (typeof text === "string" ? [...text.replace(/[<>{}\n\r\t]/g, " ").replace(/\s+/g, " ").trim()].slice(0, WORDS_MAX).join("").trim() : "");
export const backWords = (shop: Workshop) => (shop.sticker === "own" ? shop.words || "ماشي بالبركة" : (STICKERS.find((item) => item.id === shop.sticker)?.text ?? ""));

export function newWorkshop(): Workshop {
  return { parts: { engine: 0, tyres: 0, brakes: 0, tank: 0, seat: 0, lights: 0, speaker: 0 }, paint: "", sticker: "", horn: "", words: "", looks: [], tyres: 100, oil: 0 };
}

const between = (value: unknown, low: number, high: number, fallback: number) =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(high, Math.max(low, value)) : fallback;

/** A saved game may be old, cut short, or edited by hand. Whatever is wrong falls back to new. */
export function readWorkshop(text: string | null): Workshop {
  const clean = newWorkshop();
  if (!text) return clean;
  let raw: Partial<Workshop> | null = null;
  try {
    raw = JSON.parse(text) as Partial<Workshop> | null;
  } catch {
    return clean;
  }
  if (!raw || typeof raw !== "object") return clean;
  for (const card of PARTS) clean.parts[card.id] = Math.trunc(between(raw.parts?.[card.id], 0, card.steps.length - 1, 0));
  if (Array.isArray(raw.looks)) clean.looks = raw.looks.filter((id) => typeof id === "string" && LOOKS.has(id));
  if (PAINTS.some((item) => item.id === raw.paint) && (!raw.paint || clean.looks.includes(raw.paint))) clean.paint = raw.paint!;
  if (STICKERS.some((item) => item.id === raw.sticker) && (!raw.sticker || clean.looks.includes(raw.sticker))) clean.sticker = raw.sticker!;
  if (HORNS.some((item) => item.id === raw.horn) && (!raw.horn || clean.looks.includes(raw.horn))) clean.horn = raw.horn!;
  clean.words = cleanWords(raw.words);
  clean.tyres = between(raw.tyres, 0, 100, 100);
  clean.oil = Math.trunc(between(raw.oil, 0, 99, 0));
  return clean;
}

const LOOKS = new Set<string>([...PAINTS, ...STICKERS, ...HORNS].map((item) => item.id).filter(Boolean));

export function nextStep(shop: Workshop, id: PartId) {
  return PARTS.find((card) => card.id === id)?.steps[shop.parts[id] + 1] ?? null;
}

/** Returns what is left in the wallet, or null when it is not enough. */
export function buyPart(shop: Workshop, id: PartId, wallet: number): { shop: Workshop; wallet: number } | null {
  const step = nextStep(shop, id);
  if (!step || step.price > wallet) return null;
  const parts = { ...shop.parts, [id]: shop.parts[id] + 1 };
  return { shop: { ...shop, parts, tyres: id === "tyres" ? 100 : shop.tyres }, wallet: wallet - step.price };
}

export function wearLook(shop: Workshop, kind: "paint" | "sticker" | "horn", id: string, wallet: number): { shop: Workshop; wallet: number } | null {
  const item = (kind === "paint" ? PAINTS : kind === "horn" ? HORNS : STICKERS).find((entry) => entry.id === id);
  if (!item) return null;
  if (!id || shop.looks.includes(id)) return { shop: { ...shop, [kind]: id }, wallet };
  if (item.price > wallet) return null;
  return { shop: { ...shop, [kind]: id, looks: [...shop.looks, id] }, wallet: wallet - item.price };
}

const TITLES = ["توكتوك على قد حاله", "توكتوك ماشي حاله", "توكتوك محترم", "توكتوك جامد", "توكتوك معلمين"];

/** One to five stars. Every star above the first adds five percent to the fare. */
export function tukRating(shop: Workshop) {
  const have = PARTS.reduce((sum, card) => sum + shop.parts[card.id], 0) + (shop.paint ? 0.5 : 0) + (shop.sticker ? 0.5 : 0);
  const all = PARTS.reduce((sum, card) => sum + card.steps.length - 1, 0) + 1;
  const stars = Math.min(5, 1 + Math.floor((have / all) * 4 + 1e-9));
  return { stars, title: TITLES[stars - 1]!, fare: 1 + (stars - 1) * 0.05 };
}

type Stats = { accel: number; brake: number; max: number; drag: number; turn: number; radius: number };
const at = (list: readonly number[], level: number) => list[Math.min(level, list.length - 1)]!;

export function tuneStats<T extends Stats>(stats: T, parts: Parts): T {
  return {
    ...stats,
    accel: stats.accel * at([1, 1.12, 1.26], parts.engine),
    max: stats.max * at([1, 1.08, 1.16], parts.engine),
    turn: stats.turn * at([1, 1.06, 1.12], parts.tyres),
    brake: stats.brake * at([1, 1.12, 1.35], parts.brakes),
  };
}

/** What is left of the hold on a wet road. Better tyres give back what the rain takes. */
export const rainGrip = (level: number) => at([0.837, 0.93, 1], level);

export const fuelSaving = (parts: Parts) => at([1, 0.75, 0.65], parts.tank);
export const nitroCharge = (parts: Parts) => at([1, 1.15, 1.7], parts.tank);
/** How much of a jolt reaches the rider. */
export const joltShare = (parts: Parts) => at([1, 0.7, 0.45], parts.brakes);

export function fareWith(pay: number, shop: Workshop, night: number) {
  return Math.round(pay * tukRating(shop).fare * (1 + at([0, 0.1, 0.2], shop.parts.lights) * (night > 0.5 ? 1 : 0)));
}

export function tipWith(tip: number, shop: Workshop, type: RiderType) {
  return Math.round(tip * at([1, 1.08, 1.15], shop.parts.seat) * (shop.parts.speaker && type === "hurry" ? 2 : 1));
}

/** Rolling barely wears a tyre. Drifting and hard braking do. */
export function tyreWear(parts: Parts, speed: number, drifting: boolean, braking: boolean, dt: number) {
  const pace = Math.abs(speed);
  const use = pace * 0.004 + (drifting ? 1.5 : 0) + (braking && pace > 5 ? 0.35 : 0);
  return (use * dt) / at([1, 1.6, 2.4], parts.tyres);
}

export const OIL_DUE = 10;
export const OIL_HOT = 14;

export type OilState = "ok" | "due" | "hot";
export const oilState = (trips: number): OilState => (trips >= OIL_HOT ? "hot" : trips >= OIL_DUE ? "due" : "ok");

/** What worn parts leave of the speed. */
export function wearPace(tyres: number, oil: number) {
  return (tyres <= 0 ? 0.62 : tyres < 20 ? 0.88 : 1) * (oilState(oil) === "hot" ? 0.72 : 1);
}

export const tyrePrice = (parts: Parts) => at([40, 70, 110], parts.tyres);
export const oilPrice = (trips: number) => (oilState(trips) === "hot" ? 180 : 30);
