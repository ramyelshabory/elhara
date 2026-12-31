import { dayKey } from "./career.ts";

/** A gift for coming back. Seven days, each better than the one before, then the week starts over. */
export type Gift = { icon: string; name: string; cash: number; extra?: "fuel" | "fix" };
export const GIFTS: readonly Gift[] = [
  { icon: "🍵", name: "شاي على الريق", cash: 60 },
  { icon: "🥙", name: "فطار فول وطعمية", cash: 90 },
  { icon: "⛽", name: "تانك مليان", cash: 90, extra: "fuel" },
  { icon: "💵", name: "نقوط من المعلم", cash: 150 },
  { icon: "🔧", name: "صيانة على حسابنا", cash: 120, extra: "fix" },
  { icon: "🍗", name: "عزومة كفتة", cash: 220 },
  { icon: "🎁", name: "عيدية الكفاحتي", cash: 500 },
];

export type GiftState = {
  /** The last day a gift was taken, like 2027-01-01. Empty before the first one. */
  last: string;
  /** How many gifts of this week are taken. */
  step: number;
};
export const GIFT_KEY = "hara-gift";

const dayNumber = (day: string) => Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000);

export function readGift(raw: string | null): GiftState {
  try {
    const saved = JSON.parse(raw ?? "null") as Partial<GiftState> | null;
    const last = typeof saved?.last === "string" && /^\d{4}-\d\d-\d\d$/.test(saved.last) && Number.isFinite(dayNumber(saved.last)) ? saved.last : "";
    const step = Math.round(Number(saved?.step));
    return last ? { last, step: Math.max(0, Math.min(GIFTS.length, Number.isFinite(step) ? step : 0)) } : { last: "", step: 0 };
  } catch {
    return { last: "", step: 0 };
  }
}

/**
 * Which gift is waiting today, or null when it is already taken.
 * A missed day costs one step and not the whole week. A clock turned back gives nothing.
 */
export function giftToday(state: GiftState, today = dayKey()): { index: number; missed: number } | null {
  if (!state.last) return { index: 0, missed: 0 };
  const gone = dayNumber(today) - dayNumber(state.last);
  if (gone <= 0) return null;
  const missed = gone - 1;
  if (state.step >= GIFTS.length) return { index: 0, missed };
  return { index: Math.max(0, state.step - missed), missed };
}

export function takeGift(state: GiftState, today = dayKey()): { state: GiftState; gift: Gift } | null {
  const now = giftToday(state, today);
  return now && { state: { last: today, step: now.index + 1 }, gift: GIFTS[now.index]! };
}
