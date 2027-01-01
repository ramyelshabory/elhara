import type { RideAccountKey } from "./profile.ts";

export type HornId = "tuk" | "cargo" | "bus" | "micro" | "car" | "scooter" | "bicycle" | "double" | "air" | "telolet" | "zaffa";

/** Real recordings in public/voices. "" is the horn the vehicle came with. */
export const HORNS: Array<{ id: "" | HornId; name: string; note: string; price: number }> = [
  { id: "", name: "كلاكس المركبة", note: "الأصلي", price: 0 },
  { id: "double", name: "كلاكس مزدوج", note: "طويل ومسموع", price: 120 },
  { id: "air", name: "هوا نقل تقيل", note: "الكل بيوسّع", price: 320 },
  { id: "telolet", name: "تلوليت أتوبيسات", note: "نغمة سفر", price: 550 },
  { id: "zaffa", name: "كلاكس الزفة", note: "نغمة أفراح", price: 480 },
];

export const hornFile = (id: HornId) => `horn-${id}`;
export const hornFor = (ride: RideAccountKey, chosen: string): HornId => HORNS.find((item) => item.id && item.id === chosen)?.id || (ride === "suv" ? "car" : ride);

/** How far ahead the road opens up, in metres. */
export const hornReach = (chosen: string) => (chosen === "air" ? 30 : chosen === "" ? 18 : 23);
