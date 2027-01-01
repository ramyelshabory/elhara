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
  /** What each level adds besides speed and fare. */
  extra?: Partial<Omit<Gains, "speed" | "fare">>;
};

/** Shares on top of the plain vehicle: 0.2 is twenty percent more, or for petrol and knocks twenty percent less. */
export type Gains = { speed: number; fare: number; tip: number; fuel: number; nitro: number; armor: number };
export const NO_GAINS: Gains = { speed: 0, fare: 0, tip: 0, fuel: 0, nitro: 0, armor: 0 };

/** The parts every engine can take. Bigger vehicles pay more. */
const shared = (scale: number): UpgradeItem[] => [
  { id: "gearbox", icon: "🕹️", name: "علبة تروس سبور", price: 240 * scale, maxLevel: 3, speedBoost: 0.07, fareBoost: 0, visualKey: "sport_gear" },
  { id: "nos", icon: "🧯", name: "أنابيب نيترو", price: 200 * scale, maxLevel: 3, speedBoost: 0.02, fareBoost: 0, visualKey: "nos_tanks", extra: { nitro: 0.25 } },
  { id: "guard", icon: "🛡️", name: "صدّام حديد", price: 150 * scale, maxLevel: 3, speedBoost: 0, fareBoost: 0, visualKey: "bull_bar", extra: { armor: 0.2 } },
  { id: "eco", icon: "🌱", name: "كيت توفير بنزين", price: 130 * scale, maxLevel: 3, speedBoost: 0, fareBoost: 0, visualKey: "eco_kit", extra: { fuel: 0.12 } },
  { id: "meter", icon: "📲", name: "شاشة وشاحن للزبون", price: 140 * scale, maxLevel: 3, speedBoost: 0, fareBoost: 0.02, visualKey: "rider_screen", extra: { tip: 0.1 } },
];

export const RIDE_UPGRADES: Record<RideAccountKey, UpgradeItem[]> = {
  tuk: [
    { id: "engine", icon: "🚀", name: "موتور تربو", price: 180, maxLevel: 5, speedBoost: 0.08, fareBoost: 0.05, visualKey: "twin_exhaust" },
    { id: "roof", icon: "🌅", name: "سقف بانوراما وستاير", price: 140, maxLevel: 2, speedBoost: 0.02, fareBoost: 0.12, visualKey: "curtains" },
    { id: "dj", icon: "🎧", name: "طقم دي جي وسماعات", price: 220, maxLevel: 2, speedBoost: 0, fareBoost: 0.15, visualKey: "speakers" },
    { id: "rims", icon: "🛞", name: "جنوط سبور وليد", price: 160, maxLevel: 2, speedBoost: 0.05, fareBoost: 0.08, visualKey: "neon_rims" },
    ...shared(1),
  ],
  cargo: [
    { id: "bed", icon: "🧱", name: "صندوق حديد مقوّى", price: 200, maxLevel: 3, speedBoost: 0, fareBoost: 0.18, visualKey: "steel_bed" },
    { id: "motor", icon: "🚀", name: "موتور ٢٠٠ سي سي", price: 260, maxLevel: 5, speedBoost: 0.1, fareBoost: 0.06, visualKey: "big_engine" },
    { id: "canopy", icon: "⛱️", name: "تندة شمس وحبال", price: 150, maxLevel: 2, speedBoost: 0.02, fareBoost: 0.1, visualKey: "sun_canopy" },
    ...shared(1.25),
  ],
  bus: [
    { id: "ac", icon: "❄️", name: "تكييف علوي", price: 350, maxLevel: 2, speedBoost: 0, fareBoost: 0.2, visualKey: "roof_ac" },
    { id: "seats", icon: "💺", name: "كراسي جلد وستاير", price: 280, maxLevel: 2, speedBoost: 0, fareBoost: 0.15, visualKey: "vip_seats" },
    { id: "turbo", icon: "🚀", name: "تعديل موتور الديزل", price: 400, maxLevel: 5, speedBoost: 0.09, fareBoost: 0.05, visualKey: "bus_turbo" },
    ...shared(1.8),
  ],
  micro: [
    { id: "ac", icon: "❄️", name: "تكييف سقف", price: 300, maxLevel: 2, speedBoost: 0, fareBoost: 0.18, visualKey: "roof_ac" },
    { id: "seats", icon: "💺", name: "فرش كراسي وستاير", price: 240, maxLevel: 2, speedBoost: 0, fareBoost: 0.15, visualKey: "vip_seats" },
    { id: "turbo", icon: "🚀", name: "موتور بنزين معدّل", price: 340, maxLevel: 5, speedBoost: 0.09, fareBoost: 0.05, visualKey: "bus_turbo" },
    ...shared(1.6),
  ],
  car: [
    { id: "spoiler", icon: "🏁", name: "سبويلر وتظليل", price: 300, maxLevel: 2, speedBoost: 0.06, fareBoost: 0.12, visualKey: "sport_kit" },
    { id: "vip_ac", icon: "❄️", name: "تكييف VIP وعداد ديجيتال", price: 320, maxLevel: 2, speedBoost: 0, fareBoost: 0.22, visualKey: "vip_cabin" },
    { id: "turbo", icon: "🚀", name: "شاحن تربو", price: 450, maxLevel: 5, speedBoost: 0.11, fareBoost: 0.08, visualKey: "car_turbo" },
    ...shared(1.6),
  ],
  suv: [
    { id: "chrome", icon: "✨", name: "طقم كروم وجناح", price: 380, maxLevel: 2, speedBoost: 0.04, fareBoost: 0.14, visualKey: "sport_kit" },
    { id: "vip", icon: "👑", name: "كابينة كبار الزوار", price: 420, maxLevel: 2, speedBoost: 0, fareBoost: 0.24, visualKey: "vip_cabin" },
    { id: "turbo", icon: "🚀", name: "توين تربو", price: 520, maxLevel: 5, speedBoost: 0.1, fareBoost: 0.08, visualKey: "car_turbo" },
    ...shared(1.8),
  ],
  bicycle: [
    { id: "gear", icon: "⚙️", name: "تروس سباق", price: 90, maxLevel: 5, speedBoost: 0.1, fareBoost: 0.08, visualKey: "race_gears" },
    { id: "basket", icon: "📦", name: "صندوق توصيل سريع", price: 110, maxLevel: 2, speedBoost: 0.02, fareBoost: 0.15, visualKey: "delivery_box" },
    { id: "gearbox", icon: "🕹️", name: "ناقل ٢١ سرعة", price: 140, maxLevel: 3, speedBoost: 0.07, fareBoost: 0, visualKey: "sport_gear" },
    { id: "nos", icon: "🥤", name: "زجاجات مية ساقعة", price: 80, maxLevel: 3, speedBoost: 0.02, fareBoost: 0, visualKey: "nos_tanks", extra: { nitro: 0.25 } },
    { id: "guard", icon: "🛡️", name: "حماية وخوذة", price: 90, maxLevel: 3, speedBoost: 0, fareBoost: 0, visualKey: "bull_bar", extra: { armor: 0.2 } },
    { id: "meter", icon: "📲", name: "موبايل وخرايط", price: 100, maxLevel: 3, speedBoost: 0, fareBoost: 0.04, visualKey: "rider_screen" },
  ],
  scooter: [
    { id: "battery", icon: "🔋", name: "بطارية تربو", price: 150, maxLevel: 5, speedBoost: 0.1, fareBoost: 0.07, visualKey: "boost_pack" },
    { id: "neon", icon: "✨", name: "شريط نيون رياضي", price: 130, maxLevel: 2, speedBoost: 0.03, fareBoost: 0.12, visualKey: "scooter_neon" },
    ...shared(0.8),
  ],
};

const levelOf = (item: UpgradeItem, owned: Record<string, number>) => Math.min(item.maxLevel, Math.max(0, Math.trunc(owned[item.id] ?? 0)));

/** Everything the bought parts add to this ride. */
export function upgradeGains(ride: RideAccountKey, owned: Record<string, number>): Gains {
  const sum = { ...NO_GAINS };
  for (const item of RIDE_UPGRADES[ride]) {
    const level = levelOf(item, owned);
    sum.speed += level * item.speedBoost;
    sum.fare += level * item.fareBoost;
    for (const [key, value] of Object.entries(item.extra ?? {})) sum[key as keyof Gains] += level * value;
  }
  return sum;
}

export function upgradeMultipliers(ride: RideAccountKey, owned: Record<string, number>) {
  const { speed, fare } = upgradeGains(ride, owned);
  return { speed: 1 + speed, fare: 1 + fare };
}

/** The first level costs the listed price, the second twice that, the third three times. Null when it is complete. */
export function upgradePrice(item: UpgradeItem, owned: Record<string, number>) {
  const level = levelOf(item, owned);
  return level >= item.maxLevel ? null : Math.round((item.price * (level + 1)) / 5) * 5;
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
