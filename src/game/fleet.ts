/** One working day for the drivers. A ten minute shift holds five of them. */
export const WORK_DAY = 120;
/** The tuk needs this rating before anyone trusts you with a second one. */
export const FLEET_STARS = 3;
/** Money a tuk can hold before its driver stops and waits for you to collect. */
export const SAFE_DAYS = 10;
export const BROKEN = 20;

export type DriverId = "calm" | "steady" | "wild";
export const DRIVERS: Array<{ id: DriverId; icon: string; title: string; note: string; pay: number; wear: number; names: string[] }> = [
  { id: "calm", icon: "🧔", title: "هادي", note: "يومية قليلة وبيحافظ على التوك", pay: 65, wear: 3, names: ["عم سيد", "عم رجب", "الحاج فتحي", "عم شعبان"] },
  { id: "steady", icon: "👨", title: "شاطر", note: "يومية كويسة وتصليح معقول", pay: 90, wear: 6, names: ["كريم", "محمود", "مصطفى", "إسلام"] },
  { id: "wild", icon: "😎", title: "متهور", note: "يومية عالية وبيكسّر التوك", pay: 120, wear: 12, names: ["ميدو", "بيبو", "شيكا", "زيزو"] },
];

/** What the garage is at each level. Level 0 is a second tuk parked in the street. */
export const GARAGES = [
  { name: "من غير جراج", slots: 1, price: 0, shop: 0 },
  { name: "جراج المعلم", slots: 3, price: 25_000, shop: 120 },
  { name: "جراج كبير", slots: 5, price: 18_000, shop: 200 },
  { name: "جراج الحتة كلها", slots: 10, price: 45_000, shop: 320 },
] as const;

type FleetTuk = { driver: DriverId; name: string; health: number; safe: number; /** The road he was sent to. He earns more where you are known. */ hood?: string };
/** A quarter more at the very most. */
const HOOD_SHARE = 400;
export const payOn = (pay: number, standing: number) => Math.round(pay * (1 + Math.min(100, Math.max(0, standing)) / HOOD_SHARE));
export type Fleet = { garage: number; tuks: FleetTuk[]; /** Seconds into the current day. */ clock: number; /** Workshop money waiting. */ shop: number; books: Books };
/** What the garage cost since it opened, and what of it is not paid yet. */
export type Books = { days: number; drivers: number; workshop: number; rent: number; licence: number; fines: number; fixes: number; owed: number };
const newBooks = (): Books => ({ days: 0, drivers: 0, workshop: 0, rent: 0, licence: 0, fines: 0, fixes: 0, owed: 0 });
/** Rent a day for each size of garage, and a licence a week for every vehicle. */
const RENT = [0, 35, 60, 95] as const;
const LICENCE = 60;
export const rentOf = (fleet: Fleet) => RENT[Math.min(fleet.garage, RENT.length - 1)]!;

export const newFleet = (): Fleet => ({ garage: 0, tuks: [], clock: 0, shop: 0, books: newBooks() });
export const driverOf = (id: DriverId) => DRIVERS.find((driver) => driver.id === id)!;

const num = (value: unknown, low: number, high: number, fallback: number) => (typeof value === "number" && Number.isFinite(value) ? Math.min(high, Math.max(low, value)) : fallback);

export function readFleet(text: string | null): Fleet {
  const clean = newFleet();
  try {
    const raw = JSON.parse(text ?? "null") as Partial<Fleet> | null;
    if (!raw || typeof raw !== "object") return clean;
    clean.garage = Math.trunc(num(raw.garage, 0, GARAGES.length - 1, 0));
    clean.clock = num(raw.clock, 0, WORK_DAY, 0);
    clean.shop = Math.round(num(raw.shop, 0, GARAGES[clean.garage]!.shop * SAFE_DAYS, 0));
    for (const key of Object.keys(clean.books) as Array<keyof Books>) clean.books[key] = Math.round(num(raw.books?.[key], 0, 1e9, 0));
    for (const tuk of Array.isArray(raw.tuks) ? raw.tuks : []) {
      const driver = DRIVERS.find((item) => item.id === tuk?.driver);
      if (!driver || clean.tuks.length >= GARAGES[clean.garage]!.slots) continue;
      const name = driver.names.includes(tuk.name) ? tuk.name : driver.names[0]!;
      const hood = typeof tuk.hood === "string" && /^[a-z0-9-]{2,20}$/.test(tuk.hood) ? { hood: tuk.hood } : {};
      clean.tuks.push({ driver: driver.id, name, health: num(tuk.health, 0, 100, 100), safe: Math.round(num(tuk.safe, 0, driver.pay * SAFE_DAYS * ("hood" in hood ? 1.25 : 1), 0)), ...hood });
    }
    return clean;
  } catch {
    return newFleet();
  }
}

export const slotsLeft = (fleet: Fleet) => GARAGES[fleet.garage]!.slots - fleet.tuks.length;
/** Each tuk costs a little more than the last. */
export const tukPrice = (fleet: Fleet) => 2500 + fleet.tuks.length * 500;

type Deal = { fleet: Fleet; wallet: number } | null;

export function hire(fleet: Fleet, driver: DriverId, wallet: number, stars: number): Deal {
  const price = tukPrice(fleet);
  if (stars < FLEET_STARS || slotsLeft(fleet) <= 0 || price > wallet) return null;
  const { names } = driverOf(driver);
  const name = names.find((item) => !fleet.tuks.some((tuk) => tuk.name === item)) ?? names[fleet.tuks.length % names.length]!;
  return { fleet: { ...fleet, tuks: [...fleet.tuks, { driver, name, health: 100, safe: 0 }] }, wallet: wallet - price };
}

export const nextGarage = (fleet: Fleet) => GARAGES[fleet.garage + 1] ?? null;

export function growGarage(fleet: Fleet, wallet: number): Deal {
  const next = nextGarage(fleet);
  // A garage with nobody working in it would be an empty room.
  if (!next || next.price > wallet || fleet.tuks.length === 0) return null;
  return { fleet: { ...fleet, garage: fleet.garage + 1 }, wallet: wallet - next.price };
}

/** With your own workshop you only pay for the parts. */
export const fixPrice = (fleet: Fleet, health: number) => Math.ceil((100 - health) * (fleet.garage > 0 ? 1.5 : 3));

export function fixTuk(fleet: Fleet, index: number, wallet: number): Deal {
  const tuk = fleet.tuks[index];
  if (!tuk || tuk.health >= 100) return null;
  const price = fixPrice(fleet, tuk.health);
  if (price > wallet) return null;
  return { fleet: { ...fleet, books: { ...fleet.books, fixes: fleet.books.fixes + price }, tuks: fleet.tuks.map((item, i) => (i === index ? { ...item, health: 100 } : item)) }, wallet: wallet - price };
}

export const inSafe = (fleet: Fleet) => fleet.tuks.reduce((sum, tuk) => sum + tuk.safe, fleet.shop);

export function collect(fleet: Fleet, wallet: number): Deal {
  const money = inSafe(fleet);
  if (money <= 0) return null;
  // Rent and licences are settled first.
  const { books } = fleet;
  const paid = Math.min(books.owed, money);
  return { fleet: { ...fleet, shop: 0, books: { ...books, owed: books.owed - paid }, tuks: fleet.tuks.map((tuk) => ({ ...tuk, safe: 0 })) }, wallet: wallet + money - paid };
}

/** A fine is paid on the spot, and written down. */
export const addFine = (fleet: Fleet, amount: number): Fleet => ({ ...fleet, books: { ...fleet.books, fines: fleet.books.fines + amount } });

export type DayNews = { earned: number; broke: string[] };

/** Sends one of the drivers to work on a road, or anywhere with an empty name. */
export const postTo = (fleet: Fleet, index: number, hood: string): Fleet => ({
  ...fleet,
  tuks: fleet.tuks.map((tuk, i) => {
    if (i !== index) return tuk;
    const next = { ...tuk, hood };
    if (!hood) delete (next as FleetTuk).hood;
    return next;
  }),
});

/** Runs the clock. Every finished day pays each working tuk's driver share into the safe. */
export function workOn(fleet: Fleet, seconds: number, known: (road: string) => number = () => 0): { fleet: Fleet; news: DayNews | null } {
  if (fleet.tuks.length === 0) return { fleet, news: null };
  let clock = fleet.clock + seconds;
  if (clock < WORK_DAY) return { fleet: { ...fleet, clock }, news: null };
  const news: DayNews = { earned: 0, broke: [] };
  const books = { ...fleet.books };
  let { shop } = fleet;
  let tuks = fleet.tuks;
  while (clock >= WORK_DAY) {
    clock -= WORK_DAY;
    const daily = GARAGES[fleet.garage]!.shop;
    const added = Math.min(daily, daily * SAFE_DAYS - shop);
    shop += added;
    books.workshop += added;
    books.days += 1;
    if (fleet.garage > 0) {
      const due = rentOf(fleet);
      const papers = books.days % 7 === 0 ? LICENCE * (fleet.tuks.length + 1) : 0;
      books.rent += due;
      books.licence += papers;
      books.owed += due + papers;
    }
    news.earned += added;
    tuks = tuks.map((tuk) => {
      const driver = driverOf(tuk.driver);
      const pay = tuk.hood ? payOn(driver.pay, known(tuk.hood)) : driver.pay;
      if (tuk.health <= BROKEN || tuk.safe >= pay * SAFE_DAYS) return tuk;
      const health = Math.max(0, tuk.health - driver.wear);
      if (health <= BROKEN) news.broke.push(tuk.name);
      news.earned += pay;
      books.drivers += pay;
      return { ...tuk, health, safe: tuk.safe + pay };
    });
  }
  return { fleet: { ...fleet, clock, shop, tuks, books }, news };
}

export type Stage = { step: number; title: string; goal: string };

/** Where the player is on the road from driver to garage owner. */
export function journey(fleet: Fleet, stars: number): Stage {
  if (fleet.garage > 0) {
    return { step: 3, title: "صاحب جراج", goal: slotsLeft(fleet) > 0 ? "املا الجراج بتوكاتك، وتاجر في قطع الغيار" : nextGarage(fleet) ? "وسّع الجراج" : "الحتة كلها شغالة عندك" };
  }
  if (fleet.tuks.length > 0) return { step: 2, title: "بداية الأسطول", goal: "جمّع ٢٥ ألف وافتح جراج المعلم" };
  return { step: 1, title: "سواق حر", goal: stars < FLEET_STARS ? "طوّر التوك لحد ٣ نجوم عشان تشتري التاني" : "اشتري توك تاني وعيّن عليه سواق" };
}
