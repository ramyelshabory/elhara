import type { RideAccountKey } from "./profile.ts";

export type UpgradeItem = {
  id: string;
  icon: string;
  name: string;
  price: number;
  maxLevel: number;
  /** Added speed and fare for each level. */
  speedBoost: number;
  fareBoost: number;
  /** The part that appears on the model. */
  visualKey: string;
};

export const RIDE_UPGRADES: Record<RideAccountKey, UpgradeItem[]> = {
  tuk: [
    { id: "engine", icon: "🚀", name: "موتور تربو", price: 180, maxLevel: 3, speedBoost: 0.08, fareBoost: 0.05, visualKey: "twin_exhaust" },
    { id: "roof", icon: "🌅", name: "سقف بانوراما وستاير", price: 140, maxLevel: 2, speedBoost: 0.02, fareBoost: 0.12, visualKey: "curtains" },
    { id: "dj", icon: "🎧", name: "طقم دي جي وسماعات", price: 220, maxLevel: 2, speedBoost: 0, fareBoost: 0.15, visualKey: "speakers" },
    { id: "rims", icon: "🛞", name: "جنوط سبور وليد", price: 160, maxLevel: 2, speedBoost: 0.05, fareBoost: 0.08, visualKey: "neon_rims" },
  ],
  cargo: [
    { id: "bed", icon: "🧱", name: "صندوق حديد مقوّى", price: 200, maxLevel: 3, speedBoost: 0, fareBoost: 0.18, visualKey: "steel_bed" },
    { id: "motor", icon: "🚀", name: "موتور ٢٠٠ سي سي", price: 260, maxLevel: 3, speedBoost: 0.1, fareBoost: 0.06, visualKey: "big_engine" },
    { id: "canopy", icon: "⛱️", name: "تندة شمس وحبال", price: 150, maxLevel: 2, speedBoost: 0.02, fareBoost: 0.1, visualKey: "sun_canopy" },
  ],
  bus: [
    { id: "ac", icon: "❄️", name: "تكييف علوي", price: 350, maxLevel: 2, speedBoost: 0, fareBoost: 0.2, visualKey: "roof_ac" },
    { id: "seats", icon: "💺", name: "كراسي جلد وستاير", price: 280, maxLevel: 2, speedBoost: 0, fareBoost: 0.15, visualKey: "vip_seats" },
    { id: "turbo", icon: "🚀", name: "تعديل موتور الديزل", price: 400, maxLevel: 3, speedBoost: 0.09, fareBoost: 0.05, visualKey: "bus_turbo" },
  ],
  car: [
    { id: "spoiler", icon: "🏁", name: "سبويلر وتظليل", price: 300, maxLevel: 2, speedBoost: 0.06, fareBoost: 0.12, visualKey: "sport_kit" },
    { id: "vip_ac", icon: "❄️", name: "تكييف VIP وعداد ديجيتال", price: 320, maxLevel: 2, speedBoost: 0, fareBoost: 0.22, visualKey: "vip_cabin" },
    { id: "turbo", icon: "🚀", name: "شاحن تربو", price: 450, maxLevel: 3, speedBoost: 0.11, fareBoost: 0.08, visualKey: "car_turbo" },
  ],
  bicycle: [
    { id: "gear", icon: "⚙️", name: "تروس سباق", price: 90, maxLevel: 3, speedBoost: 0.1, fareBoost: 0.08, visualKey: "race_gears" },
    { id: "basket", icon: "📦", name: "صندوق توصيل سريع", price: 110, maxLevel: 2, speedBoost: 0.02, fareBoost: 0.15, visualKey: "delivery_box" },
  ],
  scooter: [
    { id: "battery", icon: "🔋", name: "بطارية تربو", price: 150, maxLevel: 3, speedBoost: 0.1, fareBoost: 0.07, visualKey: "boost_pack" },
    { id: "neon", icon: "✨", name: "شريط نيون رياضي", price: 130, maxLevel: 2, speedBoost: 0.03, fareBoost: 0.12, visualKey: "scooter_neon" },
  ],
};

const levelOf = (item: UpgradeItem, owned: Record<string, number>) => Math.min(item.maxLevel, Math.max(0, Math.trunc(owned[item.id] ?? 0)));

export function upgradeMultipliers(ride: RideAccountKey, owned: Record<string, number>) {
  let speed = 1;
  let fare = 1;
  for (const item of RIDE_UPGRADES[ride]) {
    speed += levelOf(item, owned) * item.speedBoost;
    fare += levelOf(item, owned) * item.fareBoost;
  }
  return { speed, fare };
}

/** The first level costs the listed price, the second twice that, the third three times. Null when it is complete. */
export function upgradePrice(item: UpgradeItem, owned: Record<string, number>) {
  const level = levelOf(item, owned);
  return level >= item.maxLevel ? null : item.price * (level + 1);
}

export function buyUpgrade(ride: RideAccountKey, id: string, owned: Record<string, number>, wallet: number) {
  const item = RIDE_UPGRADES[ride].find((entry) => entry.id === id);
  const price = item ? upgradePrice(item, owned) : null;
  if (!item || price === null || price > wallet) return null;
  return { owned: { ...owned, [id]: levelOf(item, owned) + 1 }, wallet: wallet - price };
}

/** Which parts to show on the model, and how big. */
export function shownParts(ride: RideAccountKey, owned: Record<string, number>) {
  return RIDE_UPGRADES[ride].map((item) => ({ key: item.visualKey, level: levelOf(item, owned) })).filter((part) => part.level > 0);
}
