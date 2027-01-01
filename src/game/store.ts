/** Spare parts: buy from the wholesaler when it is cheap, sell to the street or use them in your own workshop. */
export type GoodId = "plug" | "filter" | "tyre" | "battery" | "motor";
export type Good = { id: GoodId; icon: string; name: string; one: string; base: number };

export const GOODS: Good[] = [
  { id: "plug", icon: "✨", name: "بوجيهات", one: "بوجيه", base: 15 },
  { id: "filter", icon: "🌀", name: "فلاتر", one: "فلتر", base: 30 },
  { id: "tyre", icon: "⭕", name: "كاوتش", one: "فردة كاوتش", base: 70 },
  { id: "battery", icon: "🔋", name: "بطاريات", one: "بطارية", base: 110 },
  { id: "motor", icon: "⚙️", name: "مكن استيراد", one: "مكنة", base: 600 },
];
export const goodOf = (id: GoodId) => GOODS.find((good) => good.id === id)!;

/** Shelf space. A small shelf comes with the second tuk, the real store with the garage. */
const SPACE = [6, 15, 25, 50] as const;
export const spaceFor = (garage: number) => SPACE[Math.min(garage, SPACE.length - 1)]!;

type Haggle = "easy" | "normal" | "tight";
export type Ask = { key: number; who: string; good: GoodId; /** A repair also pays for the work. */ job: "part" | "fix"; mood: Haggle; /** Highest markup this customer accepts. Never shown. */ limit: number; days: number };
export type Store = { day: number; stock: Record<GoodId, number>; rates: Record<GoodId, number>; deal: GoodId | ""; asks: Ask[]; made: number; /** What tyres cost today against an ordinary day. */ tyreUp?: number };

export const LABOUR = 45;
export const PRICES = [
  { id: "fair", name: "سعر جدعنة", markup: 1.2 },
  { id: "street", name: "سعر السوق", markup: 1.5 },
  { id: "high", name: "سعر عالي", markup: 1.9 },
] as const;
export type PriceId = (typeof PRICES)[number]["id"];

const WHO = ["أسطى حمادة", "أسطى رضا", "عم جمعة", "أسطى سوكة", "أسطى وليد", "عم بيومي", "أسطى تيتو", "أسطى عوض"];
const SAY: Record<Haggle, string> = { easy: "محتاجها ضروري، التوك واقف", normal: "بكام يا معلم؟", tight: "اعمل لي سعر حلو، أنا لفيت كتير" };
export const askText = (ask: Ask) => SAY[ask.mood];

const flat = (value: number) => Object.fromEntries(GOODS.map((good) => [good.id, value])) as Record<GoodId, number>;
type Dice = () => number;

export function newStore(): Store {
  return { day: 0, stock: flat(0), rates: flat(1), deal: "", asks: [], made: 0 };
}

export const stockCount = (store: Store) => GOODS.reduce((sum, good) => sum + store.stock[good.id], 0);
const upNow = (store: Store, id: GoodId) => (id === "tyre" ? (store.tyreUp ?? 1) : 1);
export const buyPrice = (store: Store, id: GoodId) => Math.max(1, Math.round(goodOf(id).base * store.rates[id] * upNow(store, id)));

/** A new market day: prices move, sometimes there is a bargain, and customers come by. */
export function openDay(store: Store, garage: number, dice: Dice = Math.random): { store: Store; came: Ask[] } {
  const rates = flat(1);
  for (const good of GOODS) rates[good.id] = Math.round((0.8 + dice() * 0.5) * 100) / 100;
  const deal = dice() < 0.45 ? GOODS[Math.floor(dice() * GOODS.length)]!.id : "";
  if (deal) rates[deal] = Math.round((0.5 + dice() * 0.15) * 100) / 100;
  const day = store.day + 1;
  const asks = store.asks.map((ask) => ({ ...ask, days: ask.days - 1 })).filter((ask) => ask.days > 0);
  const came: Ask[] = [];
  const visits = 1 + (dice() < 0.35 + garage * 0.2 ? 1 : 0);
  for (let i = 0; i < visits && asks.length < 4; i++) {
    const roll = dice();
    const good: GoodId = roll < 0.27 ? "plug" : roll < 0.52 ? "filter" : roll < 0.78 ? "tyre" : roll < 0.95 ? "battery" : "motor";
    const turn = dice();
    const mood: Haggle = turn < 0.3 ? "easy" : turn < 0.7 ? "normal" : "tight";
    // The words are an honest hint, not a promise.
    const limit = { easy: 1.7, normal: 1.35, tight: 1.2 }[mood] + dice() * 0.35;
    const ask: Ask = { key: day * 10 + i, who: WHO[Math.floor(dice() * WHO.length)]!, good, job: garage > 0 && good !== "motor" && dice() < 0.35 ? "fix" : "part", mood, limit, days: 3 };
    asks.push(ask);
    came.push(ask);
  }
  return { store: { ...store, day, rates, deal, asks }, came };
}

type Trade = { store: Store; wallet: number } | null;

export function buyGood(store: Store, id: GoodId, wallet: number, garage: number): Trade {
  const price = buyPrice(store, id);
  if (price > wallet || stockCount(store) >= spaceFor(garage)) return null;
  return { store: { ...store, stock: { ...store.stock, [id]: store.stock[id] + 1 } }, wallet: wallet - price };
}

export function askPrice(ask: Ask, price: PriceId, store?: Store) {
  const markup = PRICES.find((item) => item.id === price)!.markup;
  return Math.round(goodOf(ask.good).base * markup * (store ? upNow(store, ask.good) : 1)) + (ask.job === "fix" ? LABOUR : 0);
}

/** The customer pays, or walks away for good. */
export function answerAsk(store: Store, key: number, price: PriceId, wallet: number): { store: Store; wallet: number; sold: boolean } | null {
  const ask = store.asks.find((item) => item.key === key);
  if (!ask || store.stock[ask.good] <= 0) return null;
  const asks = store.asks.filter((item) => item !== ask);
  if (PRICES.find((item) => item.id === price)!.markup > ask.limit) return { store: { ...store, asks }, wallet, sold: false };
  const money = askPrice(ask, price, store);
  return { store: { ...store, asks, stock: { ...store.stock, [ask.good]: store.stock[ask.good] - 1 }, made: store.made + money }, wallet: wallet + money, sold: true };
}

/** The part that puts a worn tuk right. */
export function partFor(health: number): GoodId {
  const missing = 100 - health;
  return missing <= 15 ? "plug" : missing <= 30 ? "filter" : missing <= 55 ? "tyre" : "battery";
}

export function usePart(store: Store, health: number): Store | null {
  const id = partFor(health);
  return store.stock[id] > 0 ? { ...store, stock: { ...store.stock, [id]: store.stock[id] - 1 } } : null;
}

const num = (value: unknown, low: number, high: number, fallback: number) => (typeof value === "number" && Number.isFinite(value) ? Math.min(high, Math.max(low, value)) : fallback);

export function readStore(text: string | null): Store {
  const clean = newStore();
  try {
    const raw = JSON.parse(text ?? "null") as Partial<Store> | null;
    if (!raw || typeof raw !== "object") return clean;
    clean.day = Math.trunc(num(raw.day, 0, 1e6, 0));
    clean.made = Math.round(num(raw.made, 0, 1e9, 0));
    for (const good of GOODS) {
      clean.stock[good.id] = Math.trunc(num(raw.stock?.[good.id], 0, 50, 0));
      clean.rates[good.id] = num(raw.rates?.[good.id], 0.4, 1.5, 1);
    }
    clean.deal = GOODS.find((good) => good.id === raw.deal)?.id ?? "";
    for (const ask of Array.isArray(raw.asks) ? raw.asks.slice(0, 4) : []) {
      if (!ask || !GOODS.some((good) => good.id === ask.good) || !(ask.mood in SAY) || !WHO.includes(ask.who)) continue;
      clean.asks.push({ key: Math.trunc(num(ask.key, 0, 1e8, 0)), who: ask.who, good: ask.good, job: ask.job === "fix" ? "fix" : "part", mood: ask.mood, limit: num(ask.limit, 1, 2.2, 1.3), days: Math.trunc(num(ask.days, 1, 3, 1)) });
    }
    return clean;
  } catch {
    return newStore();
  }
}
