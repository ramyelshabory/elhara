import { readHoods, standingIn, type Hoods } from "./hoods.ts";
import type { RideAccountKey } from "./profile.ts";

type Rule = "clean" | "intime" | "far" | "stars";
export type Contract = {
  id: string;
  icon: string;
  title: string;
  /** What is written on the board of its customers. */
  short: string;
  note: string;
  road: string;
  rides: readonly RideAccountKey[];
  /** The rank and the standing on the road that the company asks for. */
  rank: number;
  standing: number;
  trips: number;
  rule: Rule;
};

/** Shifts a contract lasts, what its trips pay more, and the bonus over everything they paid. */
export const SHIFTS = 3;
export const WORK_FARE = 1.2;
const BONUS = 0.35;
const COOL = 3;
const LOST = 10;

export const CONTRACTS: readonly Contract[] = [
  { id: "school", icon: "🎒", title: "مدرسة المعادي", short: "المدرسة", note: "٢٤ راكب من غير خبطة", road: "road9", rides: ["bus", "micro"], rank: 2, standing: 20, trips: 24, rule: "clean" },
  { id: "factory", icon: "🏭", title: "مصنع شبرا", short: "المصنع", note: "٦ نقلات والبضاعة سليمة", road: "shubra", rides: ["cargo"], rank: 2, standing: 20, trips: 6, rule: "clean" },
  { id: "homes", icon: "🏘️", title: "كمباوند زايد", short: "الكمباوند", note: "٦ توصيلات في ميعادها", road: "mehwar", rides: ["scooter", "bicycle"], rank: 2, standing: 20, trips: 6, rule: "intime" },
  { id: "market", icon: "🍅", title: "سوق الجملة", short: "سوق الجملة", note: "٦ نقلات بعيدة", road: "country", rides: ["cargo"], rank: 2, standing: 20, trips: 6, rule: "far" },
  { id: "company", icon: "🏢", title: "شركة التسعين", short: "الشركة", note: "٦ موظفين في ميعادهم", road: "ninety", rides: ["car", "suv"], rank: 3, standing: 50, trips: 6, rule: "intime" },
  { id: "hotel", icon: "🏨", title: "فندق الهرم", short: "الفندق", note: "٦ سياح بتقييم ٤ نجوم أو أكتر", road: "haram", rides: ["tuk", "car", "suv", "scooter"], rank: 3, standing: 50, trips: 6, rule: "stars" },
];
export const contractOf = (id: string) => CONTRACTS.find((item) => item.id === id);
/** One until he is known, two with a fleet, three in business. */
export const slotsAt = (rank: number) => (rank < 2 ? 0 : rank < 4 ? 1 : rank < 5 ? 2 : 3);

/** `shifts` are the ones he took its customers in, and `money` is what they paid. */
type Signed = { id: string; trips: number; shifts: number; money: number };
export type Social = { hoods: Hoods; contracts: Signed[]; /** Shifts until a company asks again. */ cooldown: Record<string, number> };
export const SOCIAL_KEY = "hara-social-v1";
export const newSocial = (): Social => ({ hoods: {}, contracts: [], cooldown: {} });

const whole = (value: unknown, most: number) => (typeof value === "number" && Number.isFinite(value) ? Math.min(most, Math.max(0, Math.round(value))) : 0);
export function readSocial(text: string | null): Social {
  try {
    const raw = JSON.parse(text ?? "null") as Partial<Social> | null;
    if (!raw || typeof raw !== "object") return newSocial();
    const contracts = (Array.isArray(raw.contracts) ? raw.contracts : []).flatMap((item) => {
      const known = contractOf(String(item?.id));
      return known ? [{ id: known.id, trips: whole(item.trips, known.trips - 1), shifts: whole(item.shifts, SHIFTS), money: whole(item.money, 1e6) }] : [];
    });
    return {
      hoods: readHoods(raw.hoods),
      contracts: contracts.filter((item, i) => contracts.findIndex((other) => other.id === item.id) === i).slice(0, 3),
      cooldown: Object.fromEntries(CONTRACTS.flatMap(({ id }) => (whole(raw.cooldown?.[id], COOL) ? [[id, whole(raw.cooldown?.[id], COOL)]] : []))),
    };
  } catch {
    return newSocial();
  }
}

/** The one company that asks for him now: of the road he is on first, then of the road that knows him best. */
export function offered(social: Social, rank: number, road: string): Contract | null {
  if (social.contracts.length >= slotsAt(rank)) return null;
  const open = CONTRACTS.filter((item) => rank >= item.rank && standingIn(social.hoods, item.road) >= item.standing && !social.cooldown[item.id] && !social.contracts.some((mine) => mine.id === item.id));
  return open.sort((a, b) => Number(b.road === road) - Number(a.road === road) || standingIn(social.hoods, b.road) - standingIn(social.hoods, a.road))[0] ?? null;
}

/** The contract that is closest to opening, for whoever has none. */
export function nearest(social: Social, rank: number): Contract {
  const left = (item: Contract) => Math.max(0, item.standing - standingIn(social.hoods, item.road)) + Math.max(0, item.rank - rank) * 100 + (social.cooldown[item.id] ?? 0) * 40 + (social.contracts.some((mine) => mine.id === item.id) ? 1000 : 0);
  return [...CONTRACTS].sort((a, b) => left(a) - left(b))[0]!;
}

export function sign(social: Social, id: string, rank: number): Social {
  if (!contractOf(id) || social.contracts.length >= slotsAt(rank) || social.contracts.some((item) => item.id === id)) return social;
  return { ...social, contracts: [...social.contracts, { id, trips: 0, shifts: 0, money: 0 }] };
}
/** Not now: it comes back after the next shift. */
export const putOff = (social: Social, id: string): Social => ({ ...social, cooldown: { ...social.cooldown, [id]: 1 } });

/** The signed contracts that have work for this vehicle on this road. */
export const workHere = (social: Social, road: string, ride: RideAccountKey) => social.contracts.filter((item) => item.shifts <= SHIFTS).flatMap((item) => {
  const known = contractOf(item.id)!;
  return known.road === road && known.rides.includes(ride) ? [known] : [];
});

/** Which customers can be the company's. */
export const suits = (contract: Contract, offer: { meters: number; guest: boolean }) => (contract.rule === "far" ? offer.meters >= 290 : contract.rule === "stars" ? offer.guest : true);

export type WorkTrip = { hits: number; late: boolean; stars: number; meters: number; pay: number };
const kept = (rule: Rule, trip: WorkTrip) => (rule === "clean" ? trip.hits === 0 : rule === "intime" ? !trip.late : rule === "stars" ? trip.stars >= 4 : trip.meters >= 290);

/** Counts a trip for its contract. The bonus comes with the last one, and the contract is gone with it, so it is paid once. */
export function deliver(social: Social, id: string, trip: WorkTrip): { social: Social; counted: boolean; trips: number; bonus: number } {
  const mine = social.contracts.find((item) => item.id === id);
  const known = contractOf(id);
  if (!mine || !known) return { social, counted: false, trips: 0, bonus: 0 };
  const counted = kept(known.rule, trip);
  const now = { ...mine, trips: mine.trips + (counted ? 1 : 0), money: mine.money + trip.pay };
  if (now.trips < known.trips) return { social: { ...social, contracts: social.contracts.map((item) => (item === mine ? now : item)) }, counted, trips: now.trips, bonus: 0 };
  return {
    social: { ...social, contracts: social.contracts.filter((item) => item !== mine), cooldown: { ...social.cooldown, [id]: COOL } },
    counted,
    trips: now.trips,
    bonus: Math.round(now.money * BONUS),
  };
}

/** A shift in which he took its customers is one of the three. */
export const startWork = (social: Social, id: string): Social => ({ ...social, contracts: social.contracts.map((item) => (item.id === id ? { ...item, shifts: item.shifts + 1 } : item)) });

/** At the end of a shift: waiting companies come closer, and a contract that ran out of shifts is over. It costs standing, never money. */
export function closeShift(social: Social): { social: Social; lost: Contract[] } {
  const lost = social.contracts.filter((item) => item.shifts >= SHIFTS).map((item) => contractOf(item.id)!);
  const cooldown = Object.fromEntries(Object.entries(social.cooldown).flatMap(([id, left]) => (left > 1 ? [[id, left - 1]] : [])));
  const hoods = { ...social.hoods };
  for (const item of lost) {
    hoods[item.road] = Math.max(0, standingIn(hoods, item.road) - LOST);
    cooldown[item.id] = COOL;
  }
  return { social: { hoods, cooldown, contracts: social.contracts.filter((item) => item.shifts < SHIFTS) }, lost };
}

/** What the company says. Heard, not written. */
export const WORK_SAID = { sign: "اتفقنا، والشغل يبدأ من النهارده!", done: "شغل ممتاز، والمكافأة وصلت!" } as const;
