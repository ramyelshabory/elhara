import { fuelCost, repairCost } from "./service.ts";

export type BayKind = "gas" | "market" | "fix" | "food";
export type Bay = { id: string; kind: BayKind; x: number; z: number; rx: number; rz: number; tx: number; tz: number; s: number };

/** Half size of the painted rectangle, in meters. */
export const BAY_HALF = { long: 1.8, wide: 1.2 } as const;
/** A cart's bay is painted behind it, so parking never bumps the cart. */
export const FOOD_BAY_BACK = 4.2;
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
  nitro: number;
  /** Extra seconds the current or the next rider will wait. */
  patience: number;
  /** Trips left with a fresh-smelling tuk. */
  fresh: number;
  /** Groceries on board for a rider. */
  errand: boolean;
};

export type Deal = { id: string; icon: string; name: string; note: string; price: number; gain: Partial<Kit> };

const pct = (value: number) => Math.min(100, value);
const digits = new Intl.NumberFormat("ar-EG", { useGrouping: false });
export const arabic = (value: number) => digits.format(value);

export const FRESH_TRIPS = 3;
export const ERRAND_PAYS = 40;

/** What this bay sells right now. An empty list means there is nothing to buy. */
export function dealsFor(kind: BayKind, kit: Kit): Deal[] {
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
    if (kit.condition >= 98) return [];
    const full = repairCost(kit.condition);
    const missing = 100 - kit.condition;
    const deals: Deal[] = [
      { id: "full", icon: "🔧", name: "صيانة شاملة", note: "ترجع ١٠٠٪", price: full, gain: { condition: 100 } },
      { id: "half", icon: "🪛", name: "تصليح سريع", note: "يصلّح ٥٠٪ من التلف", price: Math.ceil(full / 2), gain: { condition: pct(Math.round(kit.condition + missing / 2)) } },
    ];
    if (kit.wallet > 0 && deals.every((deal) => deal.price > kit.wallet)) {
      const condition = pct(Math.round(kit.condition + (missing * kit.wallet) / full));
      deals.push({ id: "rest", icon: "🪛", name: "باللي معاك", note: `توصل لـ ${arabic(condition)}٪`, price: kit.wallet, gain: { condition } });
    }
    return deals;
  }
  if (kind === "food") {
    if (kit.food >= 95) return [];
    const meal = (id: string, icon: string, name: string, price: number, fills: number): Deal => ({ id, icon, name, note: `شبع +${arabic(fills)}٪`, price, gain: { food: pct(kit.food + fills) } });
    return [meal("foul", "🫘", "سندوتش فول", 7, 40), meal("liver", "🥖", "سندوتش كبدة", 15, 65), meal("mix", "🍽️", "وجبة مشكّلة", 25, 100)];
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
