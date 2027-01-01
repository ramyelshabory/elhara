import type { RideAccountKey } from "./profile.ts";
import { arabic } from "./service-menu.ts";

/** One task a day, the same one for everybody who plays on that day. */
type Kind = "drops" | "clean" | "far" | "five" | "guest";
export type Daily = { day: string; road: string; ride: RideAccountKey; kind: Kind; goal: number; cash: number; fame: number };
export type DailyState = { day: string; progress: number; done: boolean; /** Days in a row that were finished, and the last of them. */ streak: number; last: string };
export const DAILY_KEY = "hara-daily-v1";

const ROADS = ["hara", "corniche", "ninety", "mehwar", "road9", "shubra", "alex-corniche", "haram", "nile", "downtown", "country", "ring"] as const;
const RIDES: readonly RideAccountKey[] = ["tuk", "car", "cargo", "scooter", "suv", "micro", "bicycle", "bus"];
const LINES: readonly RideAccountKey[] = ["micro", "bus"];
const HAULS: readonly RideAccountKey[] = ["cargo", "bicycle"];
const SIZE: Record<Kind, number> = { drops: 7, clean: 5, far: 3, five: 4, guest: 3 };

const dayNumber = (day: string) => Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000) || 0;
/** A fixed shuffle: the same number always gives the same answer. */
function mix(seed: number) {
  let a = Math.imul(seed ^ 0x5bd1e995, 0x2c1b3c6d);
  a = Math.imul(a ^ (a >>> 15), 0x297a2d39);
  return ((a ^ (a >>> 15)) >>> 0) / 4294967296;
}

export function dailyOf(day: string): Daily {
  const n = dayNumber(day);
  const week = Math.floor(n / 8);
  // The vehicles take turns, and no road comes twice running.
  const ride = RIDES[(((n + Math.floor(mix(week) * 8)) % 8) + 8) % 8]!;
  const road = ROADS[(((n * 5) % ROADS.length) + ROADS.length) % ROADS.length]!;
  const kinds: Kind[] = LINES.includes(ride) ? ["drops", "clean"] : HAULS.includes(ride) ? ["drops", "clean", "far"] : road === "haram" ? ["guest", "five", "clean"] : ["drops", "clean", "far", "five"];
  const kind = kinds[Math.floor(mix(n * 7 + 3) * kinds.length)]!;
  // A line carries a crowd. A friday asks for more, and pays more.
  const feast = (((n + 4) % 7) + 7) % 7 === 5;
  const goal = Math.round(SIZE[kind] * (LINES.includes(ride) ? 3 : 1) * (feast ? 1.4 : 1));
  return { day, road, ride, kind, goal, cash: feast ? 600 : 400, fame: feast ? 40 : 25 };
}

const ASK: Record<Kind, (n: number) => string> = {
  drops: (n) => `وصّل ${arabic(n)} ${n > 10 ? "زبون" : "زباين"}`,
  clean: (n) => `${arabic(n)} ${n > 10 ? "توصيلة" : "توصيلات"} من غير خبطة`,
  far: (n) => `${arabic(n)} مشاوير بعيدة`,
  five: (n) => `${arabic(n)} تقييمات ٥ نجوم`,
  guest: (n) => `وصّل ${arabic(n)} ضيوف من بره مصر`,
};
const HAUL_ASK: Partial<Record<Kind, (n: number) => string>> = { drops: (n) => `سلّم ${arabic(n)} طلبات`, clean: (n) => `${arabic(n)} طلبات توصل سليمة`, far: (n) => `${arabic(n)} طلبات بعيدة` };
export const dailyText = (daily: Daily) => ((HAULS.includes(daily.ride) && HAUL_ASK[daily.kind]) || ASK[daily.kind])(daily.goal);

export const newDaily = (day: string): DailyState => ({ day, progress: 0, done: false, streak: 0, last: "" });
const isDay = (text: unknown): text is string => typeof text === "string" && /^\d{4}-\d\d-\d\d$/.test(text);
/** Yesterday's task is gone in the morning. The row is kept while no day was missed. */
export function readDaily(text: string | null, day: string): DailyState {
  const state = newDaily(day);
  try {
    const raw = JSON.parse(text ?? "null") as Partial<DailyState> | null;
    if (!raw || typeof raw !== "object") return state;
    const last = isDay(raw.last) ? raw.last : "";
    const gap = last ? dayNumber(day) - dayNumber(last) : Infinity;
    if (gap >= 0 && gap <= 1) {
      state.last = last;
      state.streak = Math.max(1, Math.min(9999, Math.round(Number(raw.streak) || 1)));
    }
    if (raw.day !== day) return state;
    state.done = raw.done === true;
    state.progress = Math.max(0, Math.min(dailyOf(day).goal, Math.round(Number(raw.progress) || 0)));
  } catch {
    /* a new day */
  }
  return state;
}

export type DailyTrip = { road: string; ride: RideAccountKey; clean: boolean; far: boolean; stars?: number; guest?: boolean };
const fits = (daily: Daily, trip: DailyTrip) =>
  trip.road === daily.road && trip.ride === daily.ride && (daily.kind === "drops" || (daily.kind === "clean" && trip.clean) || (daily.kind === "far" && trip.far) || (daily.kind === "five" && trip.stars === 5) || (daily.kind === "guest" && !!trip.guest));

/** Seven days in a row double the money, a little more every day. */
export const dailyCash = (daily: Daily, streak: number) => Math.round((daily.cash * (1 + Math.min(6, Math.max(0, streak - 1)) / 6)) / 10) * 10;

/** Counts one delivery. The reward is there only at the moment the task is finished. */
export function countDaily(state: DailyState, trip: DailyTrip): { state: DailyState; moved: boolean; cash: number; fame: number } {
  const daily = dailyOf(state.day);
  if (state.done || !fits(daily, trip)) return { state, moved: false, cash: 0, fame: 0 };
  const progress = state.progress + 1;
  if (progress < daily.goal) return { state: { ...state, progress }, moved: true, cash: 0, fame: 0 };
  const streak = state.last && state.last !== state.day ? state.streak + 1 : 1;
  return { state: { day: state.day, progress, done: true, streak, last: state.day }, moved: true, cash: dailyCash(daily, streak), fame: daily.fame };
}
