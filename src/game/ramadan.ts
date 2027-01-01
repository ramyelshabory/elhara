/** The Ramadan season: when it is on, how its day runs, and the lanterns to collect. */
export type RamadanChoice = "auto" | "on" | "off";
export const RAMADAN_CHOICES: readonly RamadanChoice[] = ["auto", "on", "off"];
export const RAMADAN_KEY = "hara-ramadan";

/** The lanterns go up a few days early, as they do in the street. */
const EARLY_DAYS = 3;

function hijri(date: Date): { month: number; year: number } | null {
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { month: "numeric", year: "numeric" }).formatToParts(date);
    const read = (type: string) => parseInt(parts.find((part) => part.type === type)?.value ?? "", 10);
    const month = read("month");
    const year = read("year");
    return Number.isFinite(month) && Number.isFinite(year) ? { month, year } : null;
  } catch {
    return null;
  }
}

/** The Hijri year of the season this date falls in, or 0 outside it. */
export function seasonOf(date: Date): number {
  for (const ahead of [0, EARLY_DAYS]) {
    const at = hijri(new Date(date.getTime() + ahead * 86_400_000));
    if (at?.month === 9) return at.year;
  }
  return 0;
}

export const ramadanOn = (choice: RamadanChoice, date = new Date()) => choice === "on" || (choice === "auto" && seasonOf(date) > 0);

// --- The day. The game's clock runs slower, so there is time to get home.
export const RAMADAN_DAY_SECONDS = 240;
export const IFTAR_HOUR = 18;
const FAJR_HOUR = 4.5;
/** Everyone wants to be home from here on. It is also when the double fare starts. */
const HURRY_HOUR = 14;
/** The street stays empty until here, and the free tables stay open a little longer. */
const QUIET_TO = 21;
const TABLES_TO = 22.5;

export const isFasting = (hour: number) => hour >= FAJR_HOUR && hour < IFTAR_HOUR;
export const isHurry = (hour: number) => hour >= HURRY_HOUR && hour < IFTAR_HOUR;
export const isQuiet = (hour: number) => hour >= IFTAR_HOUR && hour < QUIET_TO;
export const tablesOpen = (hour: number) => hour >= IFTAR_HOUR && hour < TABLES_TO;
export const cannonFires = (before: number, now: number) => before < IFTAR_HOUR && now >= IFTAR_HOUR;
export const secondsToIftar = (hour: number) => Math.max(0, Math.ceil(((IFTAR_HOUR - hour) / 24) * RAMADAN_DAY_SECONDS));

/** What a fasting rider adds for getting home before the cannon. */
export const IN_TIME_TIP = 0.3;

// --- Lanterns on the road
export const LANTERN_CASH = 5;
export const LANTERN_PRIZES = [
  { at: 10, cash: 100 },
  { at: 50, cash: 250 },
  { at: 150, cash: 600 },
  { at: 300, cash: 1500 },
] as const;
export type LanternState = { season: number; count: number };

export function readLanterns(raw: string | null, season: number): LanternState {
  try {
    const saved = JSON.parse(raw ?? "null") as Partial<LanternState> | null;
    const count = Math.trunc(Number(saved?.count));
    if (saved?.season === season && Number.isFinite(count)) return { season, count: Math.max(0, Math.min(99_999, count)) };
  } catch {
    /* a broken save starts again */
  }
  return { season, count: 0 };
}

export const nextPrize = (count: number) => LANTERN_PRIZES.find((prize) => prize.at > count) ?? null;

export function takeLantern(state: LanternState): { state: LanternState; cash: number; prize: number } {
  const count = state.count + 1;
  const prize = LANTERN_PRIZES.find((item) => item.at === count)?.cash ?? 0;
  return { state: { ...state, count }, cash: LANTERN_CASH + prize, prize };
}

// --- What people say
type Who = "man" | "woman";
export const RAMADAN_LINES: Record<"greet" | "hurry" | "onTime" | "cannon", Record<Who, readonly string[]>> = {
  greet: {
    man: ["رمضان كريم يا أسطى!", "كل سنة واحنا طيبين يا أسطى!"],
    woman: ["رمضان كريم يا أسطى!", "كل سنة واحنا طيبين يا أسطى!"],
  },
  hurry: {
    man: ["يلا بينا يا أسطى، المحشي هيبرد!", "لو اتأخرت على الفطار، مش هيسيبولي غير السلطة!", "أنا صايم ومش مستحمل مطبات!"],
    woman: ["يلا بينا يا أسطى، المحشي هيبرد!", "لو اتأخرت على الفطار، مش هيسيبولي غير السلطة!", "أنا صايمة ومش مستحملة مطبات!"],
  },
  onTime: {
    man: ["لحقنا الفطار! والعزومة عليا!", "وصلنا قبل المدفع، تسلم إيدك!"],
    woman: ["لحقنا الفطار! والعزومة عليا!", "وصلنا قبل المدفع، تسلم إيدك!"],
  },
  cannon: {
    man: ["المدفع ضرب! معاك تمرة يا أسطى؟"],
    woman: ["المدفع ضرب! معاك تمرة يا أسطى؟"],
  },
};
/** The driver, when he is alone on the road. */
export const DRIVER_IFTAR = "المدفع ضرب! فين القطايف؟";
export const TABLE_HOST = "اتفضل يا أسطى، الفطار جاهز ومكانك محجوز!";

export const ramadanSays = (kind: keyof typeof RAMADAN_LINES, who: Who, seed: number) => {
  const list = RAMADAN_LINES[kind][who];
  return list[Math.abs(Math.trunc(seed)) % list.length]!;
};

export const RAMADAN_SPOKEN = [
  ...(["man", "woman"] as const).flatMap((voice) => [...Object.values(RAMADAN_LINES).flatMap((set) => set[voice]), DRIVER_IFTAR].map((text) => ({ voice, text }))),
  { voice: "man" as const, text: TABLE_HOST },
];
