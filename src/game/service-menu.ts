import type { FoodKind } from "./street-life.ts";
import { fuelCost, repairCost } from "./service.ts";
import { OIL_DUE, OIL_HOT, oilPrice, tyrePrice, type Parts } from "./workshop.ts";

export type BayKind = "gas" | "market" | "fix" | "food";
export type Bay = { id: string; kind: BayKind; x: number; z: number; rx: number; rz: number; tx: number; tz: number; s: number; cart?: FoodKind };

/** Half size of the painted rectangle, in meters. */
export const BAY_HALF = { long: 1.8, wide: 1.2 } as const;
/** Food stands on the sidewalk, and its parking box is on the road right beside it. */
export const FOOD_BAY_BACK = 0;
export const STOP_KMH = 0.5;
export const STOP_HOLD = 0.4;

export function insideBay(bay: Bay, x: number, z: number) {
  const dx = x - bay.x;
  const dz = z - bay.z;
  return Math.abs(dx * bay.tx + dz * bay.tz) <= BAY_HALF.long && Math.abs(dx * bay.rx + dz * bay.rz) <= BAY_HALF.wide;
}

/** Seconds the vehicle has stood still inside the bay. Any movement starts the count again. */
export function holdStop(held: number, inside: boolean, speed: number, dt: number) {
  return inside && Math.abs(speed) * 3.6 < STOP_KMH ? held + dt : 0;
}

export type Kit = {
  wallet: number;
  fuel: number;
  condition: number;
  /** 100 is full, 0 is starving. */
  food: number;
  /** 1 is a full bottle. Fish can put more than that in it. */
  nitro: number;
  /** Seconds left of a good meal that keeps hunger away. */
  steady: number;
  /** Extra seconds the current or the next rider will wait. */
  patience: number;
  /** Trips left with a fresh-smelling tuk. */
  fresh: number;
  /** Groceries on board for a rider. */
  errand: boolean;
  /** 100 is new, 0 is flat. */
  tyres: number;
  /** Trips since the last oil change. */
  oil: number;
};

export type Deal = { id: string; icon: string; name: string; note: string; price: number; gain: Partial<Kit> };

const pct = (value: number) => Math.min(100, value);
const digits = new Intl.NumberFormat("ar-EG", { useGrouping: false });
export const arabic = (value: number) => digits.format(value);

const FRESH_TRIPS = 3;
/** The fish seller, when a driver stops. */
export const FISH_WELCOME = "اتفضل يا أسطى، السمك لسه طالع من الميه!";
export const ERRAND_PAYS = 40;

/** A good meal slows hunger down to this share while it lasts. */
export const STEADY_SHARE = 0.35;

/** What this bay sells right now. An empty list means there is nothing to buy. */
export function dealsFor(kind: BayKind, kit: Kit, parts?: Parts, cart?: FoodKind): Deal[] {
  if (kind === "gas") {
    if (kit.fuel >= 98) return [];
    const full = fuelCost(kit.fuel);
    const deals: Deal[] = [{ id: "full", icon: "⛽", name: "تفويل كامل", note: `ناقص ${arabic(Math.round(100 - kit.fuel))}٪`, price: full, gain: { fuel: 100 } }];
    const part = (price: number, id: string, name: string) => {
      const fuel = pct(Math.round(kit.fuel + ((100 - kit.fuel) * price) / full));
      deals.push({ id, icon: "⛽", name, note: `يوصل لـ ${arabic(fuel)}٪`, price, gain: { fuel } });
    };
    for (const price of [20, 50]) if (price < full) part(price, `g${price}`, `بـ ${arabic(price)} جنيه`);
    // Too broke for any of them: sell whatever the wallet can cover.
    if (kit.wallet > 0 && deals.every((deal) => deal.price > kit.wallet)) part(kit.wallet, "rest", "باللي معاك");
    return deals;
  }
  if (kind === "fix") {
    const care: Deal[] = [];
    if (kit.tyres < 70 && parts) care.push({ id: "tyres", icon: "⭕", name: "كاوتش جديد", note: `الحالي ${arabic(Math.round(kit.tyres))}٪`, price: tyrePrice(parts), gain: { tyres: 100 } });
    if (kit.oil >= OIL_DUE - 3) {
      const hot = kit.oil >= OIL_HOT;
      care.push({ id: "oil", icon: hot ? "🔥" : "🛢️", name: hot ? "عمرة مكنة" : "تغيير زيت", note: hot ? "المكنة سخنت" : `بقاله ${arabic(kit.oil)} مشاوير`, price: oilPrice(kit.oil), gain: { oil: 0 } });
    }
    if (kit.condition >= 98) return care;
    const full = repairCost(kit.condition);
    const missing = 100 - kit.condition;
    const deals: Deal[] = [
      { id: "full", icon: "🔧", name: "صيانة شاملة", note: "ترجع ١٠٠٪", price: full, gain: { condition: 100 } },
      { id: "half", icon: "🔩", name: "تصليح سريع", note: "يصلّح ٥٠٪ من التلف", price: Math.ceil(full / 2), gain: { condition: pct(Math.round(kit.condition + missing / 2)) } },
    ];
    if (kit.wallet > 0 && deals.every((deal) => deal.price > kit.wallet)) {
      const condition = pct(Math.round(kit.condition + (missing * kit.wallet) / full));
      deals.push({ id: "rest", icon: "🔩", name: "باللي معاك", note: `توصل لـ ${arabic(condition)}٪`, price: kit.wallet, gain: { condition } });
    }
    // What is most urgent comes first, so it is the one already picked.
    return kit.condition < 60 ? [...deals, ...care] : [...care, ...deals];
  }
  if (kind === "food") {
    if (cart === "fish") {
      if (kit.food >= 95 && kit.nitro >= 1.5) return [];
      const dish = (id: string, icon: string, name: string, price: number, fills: number, nitro: number, minutes: number): Deal => ({
        id, icon, name, price,
        note: `شبع +${arabic(fills)}٪ يطوّل ${minutes === 2 ? "دقيقتين" : `${arabic(minutes)} دقايق`} · نيترو ${arabic(nitro * 100)}٪`,
        gain: { food: pct(kit.food + fills), nitro: Math.max(kit.nitro, nitro), steady: Math.max(kit.steady, minutes * 60) },
      });
      return [dish("shrimp", "🍤", "ساندوتش جمبري", 25, 70, 1, 2), dish("grill", "🐟", "سمك مشوي ورز", 45, 100, 1.5, 4), dish("tray", "🦞", "صينية سي فود", 65, 100, 2, 6)];
    }
    if (cart === "cafe") {
      const deals: Deal[] = [{ id: "tea", icon: "🍵", name: "شاي بالنعناع", note: "شبع +٢٠٪ والزبون يصبر ١٥ ثانية", price: 8, gain: { food: pct(kit.food + 20), patience: kit.patience + 15 } }];
      deals.push({ id: "coffee", icon: "☕", name: "قهوة مظبوطة", note: "شبع +١٠٪ ونيترو كامل", price: 15, gain: { food: pct(kit.food + 10), nitro: Math.max(kit.nitro, 1) } });
      deals.push({ id: "feteer", icon: "🥞", name: "فطير مشلتت وعسل", note: "شبع ١٠٠٪ يطوّل ٣ دقايق", price: 30, gain: { food: 100, steady: Math.max(kit.steady, 180) } });
      // A hungry driver is offered the meal first.
      return kit.food < 50 ? deals.reverse() : deals;
    }
    if (kit.food >= 95) return [];
    const meal = (id: string, icon: string, name: string, price: number, fills: number): Deal => ({ id, icon, name, note: `شبع +${arabic(fills)}٪`, price, gain: { food: pct(kit.food + fills) } });
    if (cart === "koshary") {
      const deals = [meal("small", "🥣", "علبة صغيرة", 10, 50), meal("large", "🍲", "علبة كبيرة", 18, 80)];
      // The chili wakes the driver up.
      const hot = meal("hot", "🌶️", "كبيرة بالشطة", 32, 80);
      deals.push({ ...hot, note: `${hot.note} ونيترو كامل`, gain: { ...hot.gain, nitro: 1 } });
      return deals;
    }
    return [meal("foul", "🥣", "سندوتش فول", 7, 40), meal("liver", "🥖", "سندوتش كبدة", 15, 65), meal("mix", "🍽️", "وجبة مشكّلة", 25, 100)];
  }
  const shelf: Deal[] = [{ id: "water", icon: "💧", name: "زجاجة مياه", note: "شبع +١٥٪", price: 5, gain: { food: pct(kit.food + 15) } }];
  shelf.push({ id: "energy", icon: "⚡", name: "مشروب طاقة", note: "يملا النيترو فورًا", price: 20, gain: { nitro: 1 } });
  shelf.push({ id: "coffee", icon: "☕", name: "قهوة للزبون", note: "يصبر ١٠ ثواني زيادة", price: 12, gain: { patience: kit.patience + 10 } });
  if (kit.fresh < FRESH_TRIPS) shelf.push({ id: "fresh", icon: "🌲", name: "معطر توكتوك", note: "بقشيش أعلى ٣ مشاوير", price: 25, gain: { fresh: FRESH_TRIPS } });
  if (!kit.errand) shelf.push({ id: "errand", icon: "🛍️", name: "طلبات زبون", note: `الزبون الجاي يدفع ${arabic(ERRAND_PAYS)} ج`, price: 25, gain: { errand: true } });
  return shelf;
}

export function buyDeal(kit: Kit, deal: Deal): Kit | null {
  if (deal.price > kit.wallet) return null;
  return { ...kit, ...deal.gain, wallet: kit.wallet - deal.price };
}
