import { riderFrom, riderVoice } from "./rider-lines.ts";
import { EXITS, ROAD_NAMES, type LinkedRoad } from "./junction.ts";
import type { RingTrip } from "./ring.ts";

export type Perk = "clean" | "hurry" | "drift" | "quiet" | "none";

type Rider = {
  name: string;
  dest: string;
  color: number;
  perk: Perk;
  ask: string;
};

const RIDERS: Rider[] = [
  { name: "أم علي", dest: "القهوة", color: 0xe07a32, perk: "clean", ask: "من غير خبطات وهديك بقشيش" },
  { name: "حمادة", dest: "البقالة", color: 0x2f6b3a, perk: "hurry", ask: "لو وصلت قبل نص الوقت الأجرة دبل" },
  { name: "نورا", dest: "الصيدلية", color: 0xc23b5a, perk: "drift", ask: "كل انجراف بخمسة جنيه يا معلم" },
  { name: "الحاج سيد", dest: "الجامع", color: 0x1d4e89, perk: "quiet", ask: "من غير زمارة وهديك بقشيش" },
  { name: "سلمى", dest: "المدرسة", color: 0xf2c14e, perk: "none", ask: "على المدرسة بسرعة يا حبوب" },
  { name: "عبده", dest: "الورشة", color: 0x6b3f8c, perk: "none", ask: "وديني الورشة يا معلم" },
  { name: "محمود", dest: "البيت", color: 0x3d348b, perk: "hurry", ask: "على البيت بسرعة يا ياسطي" },
  { name: "فاطمة", dest: "السوق", color: 0xc45512, perk: "clean", ask: "من غير خبطات وهديك بقشيش" },
  { name: "كريم", dest: "السنترال", color: 0x1f6b6b, perk: "quiet", ask: "من غير زمارة وهديك بقشيش" },
  { name: "دينا", dest: "العيادة", color: 0xe4378b, perk: "drift", ask: "كل انجراف بخمسة جنيه يا حبوب" },
  { name: "ياسمين", dest: "الجامعة", color: 0x7a4a9a, perk: "hurry", ask: "لو وصلت قبل نص الوقت الأجرة دبل" },
  { name: "مصطفى", dest: "النادي", color: 0x2a6aa3, perk: "drift", ask: "كل انجراف بخمسة جنيه يا معلم" },
  { name: "هبة", dest: "الشغل", color: 0x1f9a94, perk: "hurry", ask: "لو وصلت قبل نص الوقت الأجرة دبل" },
  { name: "يوسف", dest: "الجامعة", color: 0xb5722a, perk: "hurry", ask: "لو وصلت قبل نص الوقت الأجرة دبل" },
  { name: "مروة", dest: "الكافيه", color: 0xd8347f, perk: "quiet", ask: "من غير زمارة وهديك بقشيش" },
  { name: "طارق", dest: "الجيم", color: 0x4f5d73, perk: "none", ask: "وديني الجيم يا معلم" },
  { name: "شيماء", dest: "المكتبة", color: 0x4f8a3c, perk: "none", ask: "على المكتبة لو سمحت" },
  { name: "عمرو", dest: "الشغل", color: 0x8c2f2f, perk: "clean", ask: "من غير خبطات وهديك بقشيش" },
  { name: "رنا", dest: "النادي", color: 0xb0532a, perk: "drift", ask: "كل انجراف بخمسة جنيه يا حبوب" },
  { name: "حسام", dest: "المحطة", color: 0x3f7a4b, perk: "quiet", ask: "من غير زمارة وهديك بقشيش" },
  { name: "آية", dest: "البيت", color: 0xc98a1c, perk: "clean", ask: "من غير خبطات وهديك بقشيش" },
  { name: "مازن", dest: "الكافيه", color: 0x5a4a9c, perk: "drift", ask: "كل انجراف بخمسة جنيه يا معلم" },
];

/** Guests of Egypt. Each deal has one visitor from abroad, one from the Gulf, and one from a neighbour. */
const TOURISTS: Rider[] = [
  { name: "جون", dest: "الأهرامات", color: 0x2f7fb5, perk: "none", ask: "سائح رايح الأهرامات" },
  { name: "إيما", dest: "المتحف", color: 0xe0705a, perk: "clean", ask: "سائحة · من غير خبطات وفيه بقشيش" },
  { name: "مايك", dest: "خان الخليلي", color: 0x4e8f3a, perk: "drift", ask: "سائح · كل انجراف بخمسة جنيه" },
  { name: "صوفي", dest: "الفندق", color: 0x9a5fc0, perk: "none", ask: "سائحة رايحة الفندق" },
  { name: "بو فهد", dest: "الأهرامات", color: 0xb08a3c, perk: "quiet", ask: "ضيف من الخليج · من غير زمارة" },
  { name: "نوف", dest: "المول", color: 0x2a9d8f, perk: "none", ask: "ضيفة من الخليج رايحة المول" },
  { name: "سعود", dest: "النيل", color: 0x5a6fb0, perk: "drift", ask: "ضيف من الخليج · كل انجراف بخمسة جنيه" },
  { name: "حصة", dest: "المتحف", color: 0xc2527f, perk: "clean", ask: "ضيفة من الخليج · من غير خبطات" },
  { name: "عثمان", dest: "الحسين", color: 0x2f8f5b, perk: "none", ask: "ضيف من السودان رايح الحسين" },
  { name: "تهاني", dest: "العتبة", color: 0xd87a2a, perk: "clean", ask: "ضيفة من السودان · من غير خبطات" },
  { name: "قحطان", dest: "الدقي", color: 0x9a3f2f, perk: "quiet", ask: "ضيف من اليمن · من غير زمارة" },
  { name: "بلقيس", dest: "الجامعة", color: 0x6a4fb0, perk: "none", ask: "ضيفة من اليمن رايحة الجامعة" },
  { name: "ليبان", dest: "الفندق", color: 0x3f9fd8, perk: "none", ask: "ضيف من الصومال رايح الفندق" },
  { name: "هودن", dest: "المول", color: 0x1f8f9a, perk: "clean", ask: "ضيفة من الصومال · من غير خبطات" },
];

const NEIGHBOURS = ["sudan", "yemen", "somalia"] as const;

/** Puts the guests among the ten. On the Pyramids street they take the four longest trips. */
function withGuests(offers: Offer[], seed: number, woman?: boolean, toGiza = false) {
  const fits = shuffle(TOURISTS.filter((rider) => woman === undefined || (riderVoice(rider.name) === "woman") === woman), seed + 53);
  const turn = Math.abs(seed);
  if (toGiza) {
    const arabs = ["gulf", ...NEIGHBOURS] as const;
    const wanted = ["foreign", arabs[turn % 4]!, "foreign", arabs[(turn + 1 + (turn % 3)) % 4]!];
    const spots = offers.flatMap((offer, at) => (offer.meters >= 290 ? [at] : []));
    spots.slice(0, 4).forEach((at, i) => {
      const [who] = fits.splice(fits.findIndex((rider) => riderFrom(rider.name) === wanted[i]), 1);
      offers[at] = { ...offers[at]!, ...who! };
    });
    return offers;
  }
  (["foreign", "gulf", NEIGHBOURS[turn % 3]!] as const).forEach((from, i) => {
    const at = (turn * 3 + i * 4) % offers.length;
    offers[at] = { ...offers[at]!, ...fits.find((rider) => riderFrom(rider.name) === from)! };
  });
  return offers;
}

/** Visitors pay half as much again. */
export const GUEST_FARE = 1.5;
export const guestPays = (offer: { name: string; haul?: boolean }) => (!offer.haul && riderFrom(offer.name) !== "egypt" ? GUEST_FARE : 1);

/** On the Pyramids street a guest either goes all the way to the gate, or comes back from there to the hotel. */
export function sendToGiza(offer: Offer, meters: number | null): Offer {
  if (offer.haul || offer.meters < 290 || riderFrom(offer.name) === "egypt") return offer;
  const promise = { clean: " · من غير خبطات", hurry: "", drift: " · كل انجراف بخمسة جنيه", quiet: " · من غير زمارة", none: "" }[offer.perk];
  if (meters === null) return { ...offer, dest: "الفندق", ask: `راجع الفندق من الأهرامات${promise}` };
  return { ...offer, meters, clock: longClock(meters), label: "للأهرامات", dest: "الأهرامات", ask: `🐫 للأهرامات${promise}`, giza: true };
}

const TIERS = [
  { meters: 60, clock: 26, label: "قريب" },
  { meters: 120, clock: 40, label: "متوسط" },
  { meters: 220, clock: 52, label: "بعيد" },
  { meters: 290, clock: 66, label: "طويل" },
  { meters: 359, clock: 80, label: "أطول مشوار" },
] as const;

export type Offer = Rider & {
  meters: number;
  clock: number;
  label: string;
  haul?: boolean;
  /** How many ride together, one to three. */
  party?: number;
  /** A light order on a scooter or a bicycle. */
  light?: boolean;
  /** Pays two and a half times as much. */
  vip?: boolean;
  /** Got in during the rush hour, so the fare is double however long the trip takes. */
  rush?: boolean;
  /** Where the goods are picked up, and who gets them. */
  shop?: string;
  client?: string;
  /** Ends at the Pyramids gate. */
  giza?: boolean;
  /** The roads to take one after another, and how many meters along the last one. */
  via?: { way: LinkedRoad[]; rest: number };
  /** A regular who trusts the driver, with an order of his own. */
  special?: boolean;
  /** What a meter past the first tiers pays on this road. */
  rate?: number;
};

/** A shift lasts ten minutes. The player can add another one when it ends. */
export const SHIFT_SECONDS = 600;

const clockDigits = new Intl.NumberFormat("ar-EG", { minimumIntegerDigits: 2 });

export function shiftClock(left: number) {
  const seconds = Math.max(0, Math.ceil(left));
  return `${clockDigits.format(Math.floor(seconds / 60))}:${clockDigits.format(seconds % 60)}`;
}
/** The driver starts a shift this full, loses this much a second, and slows down under the last number. */
export const FOOD_START = 90;
export const FOOD_USE = 0.3;
export const FOOD_LOW = 25;

function shuffle<T>(list: readonly T[], seed: number) {
  const out = list.slice();
  let state = (seed || 1) >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    const swap = out[i]!;
    out[i] = out[j]!;
    out[j] = swap;
  }
  return out;
}

/** Up to ten customers at once. Near, mid, and far stay in the mix. */
const OFFER_OPEN = 10;

export function dealOffers(seed: number, toGiza = false): Offer[] {
  return withGuests(dealLocals(seed), seed, undefined, toGiza);
}

function dealLocals(seed: number): Offer[] {
  const people = shuffle(RIDERS, seed);
  const tiers = shuffle(
    Array.from({ length: OFFER_OPEN }, (_, index) => TIERS[index % TIERS.length]!),
    seed + 17,
  );
  const parties = shuffle([1, 1, 1, 1, 1, 2, 2, 2, 3, 3], seed + 31);
  return tiers.map((tier, index) => ({ ...people[index % people.length]!, ...tier, party: parties[index % parties.length]! }));
}

/** On a scooter a woman rides behind a woman and a man behind a man, one at a time. */
export function dealScooter(seed: number, womanDriving: boolean, toGiza = false): Offer[] {
  const pool = RIDERS.filter((rider) => !/^(أم|الحاج) /.test(rider.name) && (riderVoice(rider.name) === "woman") === womanDriving);
  const people = shuffle(pool, seed);
  return withGuests(dealLocals(seed).map((offer, index) => ({ ...offer, ...people[index % people.length]!, party: 1 })), seed, womanDriving, toGiza);
}

/** Every extra head adds a third of the fare. */
function partyFare(base: number, party = 1) {
  return Math.round(base * (1 + 0.35 * (party - 1)));
}

export function cargoFare(meters: number) {
  if (meters <= 60) return 22;
  if (meters <= 120) return 64;
  if (meters <= 220) return 102;
  // Past that every metre pays more, so a long trip is worth the road.
  if (meters <= 290) return 155;
  return Math.round(210 + Math.max(0, meters - 359) * 0.7);
}

const CARGO: Rider[] = [
  { name: "خضار", dest: "السوق", color: 0x2f6b3a, perk: "hurry", ask: "قبل نص الوقت والأجرة دبل" },
  { name: "أسمنت", dest: "العمارة", color: 0x8a8178, perk: "clean", ask: "من غير خبطات وفي بقشيش" },
  { name: "أجهزة", dest: "المحل", color: 0x1d4e89, perk: "none", ask: "وصّل الأجهزة سليمة" },
  { name: "كراتين", dest: "المخزن", color: 0xc45512, perk: "quiet", ask: "من غير كلاكس وفي بقشيش" },
  { name: "موبيليا", dest: "الشقة", color: 0x8c5a3c, perk: "clean", ask: "من غير خبطات وفي بقشيش" },
  { name: "مياه", dest: "العمارة", color: 0x3d7ea6, perk: "hurry", ask: "قبل نص الوقت والأجرة دبل" },
  { name: "حدايد", dest: "الموقع", color: 0x5c6670, perk: "none", ask: "وصّل الحدايد سليمة" },
  { name: "قماش", dest: "التجار", color: 0x8c2f5b, perk: "quiet", ask: "من غير كلاكس وفي بقشيش" },
  { name: "فراخ", dest: "المطعم", color: 0xc9845a, perk: "hurry", ask: "قبل نص الوقت والأجرة دبل" },
  { name: "كتب", dest: "المكتبة", color: 0x2f4f6b, perk: "clean", ask: "من غير خبطات وفي بقشيش" },
];

const CARGO_TIERS = [
  { meters: 60, clock: 34, label: "قريب" },
  { meters: 120, clock: 48, label: "متوسط" },
  { meters: 220, clock: 64, label: "بعيد" },
  { meters: 290, clock: 82, label: "طويل" },
  { meters: 359, clock: 100, label: "أطول مشوار" },
] as const;

/** Up to ten cargo jobs at once. Near, mid, and far stay in the mix. */
export function dealCargo(seed: number): Offer[] {
  const loads = shuffle(CARGO, seed);
  const tiers = shuffle(
    Array.from({ length: OFFER_OPEN }, (_, index) => CARGO_TIERS[index % CARGO_TIERS.length]!),
    seed + 17,
  );
  return tiers.map((tier, index) => ({
    ...loads[index % loads.length]!,
    meters: tier.meters,
    clock: tier.clock,
    label: tier.label,
    haul: true,
    shop: CARGO_SHOPS[loads[index % loads.length]!.name],
  }));
}

/** Short trips have set prices. A long one pays the base, and then the distance at the rate of its road. */
export function baseFare(meters: number, rate = 0.55) {
  if (meters <= 60) return 18;
  if (meters <= 120) return 55;
  if (meters <= 220) return 88;
  if (meters <= 290) return 135;
  if (meters <= 359) return 180;
  return Math.round(180 + (meters - 359) * rate);
}

/** A trip longer than this earns a bonus when nothing was hit on the way. */
export const LONG_TRIP = 400;
export const LONG_BONUS = 1.3;
export const earnsLong = (offer: { meters: number }, hits: number) => offer.meters > LONG_TRIP && hits === 0;

const COUNTRY_RATE = 0.5;
/** Suitcases and a card at the gate: a trip to or from the airport pays a little more. */
const FLIGHT_RATE = 0.6;
const TOWNS = ["قليوب", "قها", "طوخ", "بنها"];
const FAR_TRIPS = [520, 610, 700, 790];

const DESERT_TOWNS = ["السادات", "وادي النطرون", "العامرية", "الرست هاوس", "برج العرب"];
/** On the country road the long trips are really long: from five hundred to eight hundred meters. */
export function sendFar(offer: Offer, turn: number, road = "country"): Offer {
  if (offer.meters < 290 || offer.light) return offer;
  const meters = FAR_TRIPS[turn % FAR_TRIPS.length]!;
  const towns = road === "desert" ? DESERT_TOWNS : TOWNS;
  const town = towns[turn % towns.length]!;
  return { ...offer, meters, clock: Math.round((offer.clock * meters) / offer.meters), label: "سفر", rate: COUNTRY_RATE, ...(offer.haul || riderFrom(offer.name) !== "egypt" ? {} : { dest: town, ask: offer.perk === "none" ? `مشوار سفر لـ${town}` : offer.ask }) };
}

/** A trip that starts on one road and ends on another. `meters` is all of it, and `rest` is the part on the last road. */
export function sendAcross(offer: Offer, way: LinkedRoad[], meters: number, rest: number, turn: number): Offer {
  const road = way[way.length - 1]!;
  const dest = road === "haram" ? "الأهرامات" : road === "country" ? TOWNS[turn % TOWNS.length]! : ROAD_NAMES[road];
  if (road === "airport") return { ...offer, meters: Math.round(meters), clock: longClock(meters) + 14, label: "للمطار", dest: "المطار", ask: "✈ على المطار، عندي طيارة", perk: "none", rate: FLIGHT_RATE, giza: undefined, via: { way, rest } };
  const ask = way.includes("ring") ? `على ${dest} من الدائري` : way.length > 1 || turn < 0 ? `على ${dest}` : `من الميدان على ${dest}`;
  return { ...offer, meters: Math.round(meters), clock: longClock(meters) + 8, label: "بين الطرق", dest, ask, perk: "none", rate: COUNTRY_RATE, giza: undefined, via: { way, rest } };
}

/** Out of the arrivals hall with the suitcases, to any road of the game. */
export function sendFromAirport(offer: Offer, way: LinkedRoad[], meters: number, rest: number, turn: number): Offer {
  const sent = sendAcross(offer, way, meters, rest, turn);
  return { ...sent, clock: sent.clock + 8, label: "من المطار", ask: `🧳 من المطار على ${sent.dest}`, rate: FLIGHT_RATE };
}

/** On the ring road: down at one of its exits, or off it into the town behind the exit. */
export function sendOnRing(offer: Offer, trip: RingTrip, meters: number, rest: number, turn: number): Offer {
  if (trip.road) return { ...sendAcross(offer, [trip.road], meters, rest, turn), ask: `نزلة ${ROAD_NAMES[trip.road]} وادخل جوه` };
  const dest = `نزلة ${ROAD_NAMES[EXITS[trip.exit]!]}`;
  return { ...offer, meters: Math.round(meters), clock: longClock(meters), label: "على الدائري", dest, perk: "none", ask: `نزّلني عند ${dest}`, rate: COUNTRY_RATE, giza: undefined };
}

/** Time for a trip measured to the gate, a little kinder than an ordinary one, since the whole street is in the way. */
const longClock = (meters: number) => Math.round((meters * 95) / 359);

/** What people order from the restaurants, each with the place that cooks it. */
const ORDERS: Array<Rider & { shop: string }> = [
  { name: "كشري", shop: "كشري الحارة", dest: "المكتب", color: 0xd8301c, perk: "hurry", ask: "وهو سخن والأجرة دبل" },
  { name: "بيتزا", shop: "بيتزا الفرن", dest: "الشقة", color: 0xe07a32, perk: "hurry", ask: "وهي سخنة والأجرة دبل" },
  { name: "برجر", shop: "برجر الناصية", dest: "الجيم", color: 0x2f8f5b, perk: "none", ask: "طلب عادي، على مهلك" },
  { name: "كفتة", shop: "حاتي الشارع", dest: "البيت", color: 0x8c2f2f, perk: "clean", ask: "من غير خبطات وفي بقشيش" },
  { name: "فطير", shop: "فطاطري البلد", dest: "القهوة", color: 0xd8a03c, perk: "clean", ask: "من غير خبطات وفي بقشيش" },
  { name: "فول وطعمية", shop: "فول الصبح", dest: "الورشة", color: 0x4f8a3c, perk: "none", ask: "طلب عادي، على مهلك" },
  { name: "حواوشي", shop: "حواوشي المعلم", dest: "السنترال", color: 0xb5722a, perk: "hurry", ask: "وهو سخن والأجرة دبل" },
  { name: "عصير", shop: "عصير القصب", dest: "الجامعة", color: 0xf0a020, perk: "clean", ask: "من غير خبطات عشان ما يدلقش" },
  { name: "سمك", shop: "سمك البحر", dest: "العيادة", color: 0x2a6aa3, perk: "quiet", ask: "من غير كلاكس، البيبي نايم" },
  { name: "حلويات", shop: "حلواني الفرح", dest: "عيد الميلاد", color: 0xd8347f, perk: "quiet", ask: "من غير كلاكس، دي مفاجأة" },
];

const CARGO_SHOPS: Record<string, string> = {
  خضار: "خضار وفاكهة",
  أسمنت: "مواد بناء",
  أجهزة: "أجهزة كهربائية",
  كراتين: "تجارة وتوزيع",
  موبيليا: "معرض موبيليا",
  مياه: "مياه معدنية",
  حدايد: "حدايد وبويات",
  قماش: "أقمشة وستاير",
  فراخ: "فراخ طازة",
  كتب: "مكتبة وأدوات",
};

/** Restaurant orders for the bicycle. */
export function dealDelivery(seed: number): Offer[] {
  const orders = shuffle(ORDERS, seed);
  // Whoever ordered waits at the door.
  const clients = shuffle(RIDERS, seed + 71);
  return dealCargo(seed).map((job, index) => ({ ...job, ...orders[index % orders.length]!, client: clients[index]!.name, light: true }));
}

/** The plain fare for one trip, before what the customer promised. */
export function tripFare(offer: { meters: number; rate?: number; haul?: boolean; light?: boolean; party?: number }) {
  if (offer.haul) return Math.round(cargoFare(offer.meters) * (offer.light ? 0.8 : 1));
  return partyFare(baseFare(offer.meters, offer.rate), offer.party);
}

export function settleFare(
  offer: { meters: number; rate?: number; clock: number; perk: Perk; haul?: boolean; light?: boolean; party?: number },
  trip: { seconds: number; hits: number; drifts: number; horned: boolean },
  combo: number,
) {
  let pay = tripFare(offer);
  if (offer.perk === "clean" && trip.hits === 0) pay = Math.round(pay * 1.5);
  if (offer.perk === "hurry" && trip.seconds < offer.clock / 2) pay *= 2;
  if (offer.perk === "drift") pay += trip.drifts * 5;
  if (offer.perk === "quiet" && !trip.horned) pay = Math.round(pay * 1.5);
  if (earnsLong(offer, trip.hits)) pay = Math.round(pay * LONG_BONUS);
  return Math.round(pay * combo);
}

export function trafficForStage(level: number) {
  const step = Math.max(1, Math.min(4, Math.round(level)));
  return 4 + step;
}

export function closePassPay(gap: number, speed: number) {
  if (gap < 1.5 && speed > 9) return 3;
  return 0;
}

export function perkMark(perk: Perk) {
  if (perk === "clean") return "ن";
  if (perk === "hurry") return "د";
  if (perk === "drift") return "ل";
  if (perk === "quiet") return "ه";
  return "ع";
}
