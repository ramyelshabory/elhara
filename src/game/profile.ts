import { stageFor } from "./garage.ts";

export const RIDES = ["tuk", "cargo", "bus", "micro", "car", "suv", "bicycle", "scooter"] as const;
export type RideAccountKey = (typeof RIDES)[number];
export const SHIFT_CHOICES = [3, 5, 10, 15, 0] as const;
/** Minutes in a shift. 0 is an open shift, without an end. */
export type ShiftMinutes = (typeof SHIFT_CHOICES)[number];

export type DriverPreset = {
  id: string;
  name: string;
  gender: "boy" | "girl";
  perk: string;
  /** Lower saves petrol. */
  fuelFactor: number;
  tipBonus: number;
  /** Higher holds the road better in quick turns. */
  swerveGrip: number;
  /** Which figure sits at the wheel, and in what color. */
  person: "driver" | "man1" | "man2" | "woman1";
  shirt: number;
  /** The voice: how high, how quick, and whose it sounds like. */
  voice: { pitch: number; pace: number; kind: string };
};

export const DRIVERS: readonly DriverPreset[] = [
  { id: "d1", name: "الأسطى كريم", gender: "boy", perk: "توفير بنزين ١٠٪", fuelFactor: 0.9, tipBonus: 1, swerveGrip: 1, person: "driver", shirt: 0x2457a6, voice: { pitch: 0.92, pace: 1, kind: "صوت شاب" } },
  { id: "d2", name: "الأسطى ميدو", gender: "boy", perk: "ملك الغرز، تحكم +١٥٪", fuelFactor: 1, tipBonus: 1.05, swerveGrip: 1.15, person: "man1", shirt: 0xc8302b, voice: { pitch: 1.13, pace: 1.05, kind: "صوت ولد" } },
  { id: "d3", name: "عم عبده", gender: "boy", perk: "بقشيش +١٥٪", fuelFactor: 1, tipBonus: 1.15, swerveGrip: 1, person: "man2", shirt: 0x3f7a4b, voice: { pitch: 0.8, pace: 0.93, kind: "صوت راجل كبير" } },
  { id: "d4", name: "الأسطى ندى", gender: "girl", perk: "سواقة هادية، بقشيش +١٥٪", fuelFactor: 0.95, tipBonus: 1.15, swerveGrip: 1, person: "woman1", shirt: 0xf2c14e, voice: { pitch: 0.87, pace: 0.98, kind: "صوت ست" } },
  { id: "d5", name: "سارة التربو", gender: "girl", perk: "تحكم +١٥٪ في اللفات", fuelFactor: 1, tipBonus: 1.05, swerveGrip: 1.15, person: "woman1", shirt: 0xd8347f, voice: { pitch: 1.2, pace: 1.05, kind: "صوت بنت" } },
  { id: "d6", name: "مريم السريعة", gender: "girl", perk: "بنزين أقل وبقشيش أعلى", fuelFactor: 0.92, tipBonus: 1.1, swerveGrip: 1.05, person: "woman1", shirt: 0x1f9a94, voice: { pitch: 1.12, pace: 1.02, kind: "صوت بنت" } },
];

type RideAccount = { wallet: number; earned: number; level: number; upgrades: Record<string, number> };
export type PlayerProfile = {
  driverId: string;
  customName: string;
  shiftMinutes: ShiftMinutes;
  accounts: Record<RideAccountKey, RideAccount>;
};

export const PROFILE_KEY = "hara-profile-v2";
export const NAME_MAX = 14;

const emptyAccount = (): RideAccount => ({ wallet: 0, earned: 0, level: 1, upgrades: {} });
const money = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0);

export function cleanName(text: unknown) {
  const name = typeof text === "string" ? text.replace(/[<>{}\n\r\t]/g, " ").replace(/\s+/g, " ").trim() : "";
  return [...name].slice(0, NAME_MAX).join("").trim() || "المعلم";
}

export function createDefaultProfile(): PlayerProfile {
  return {
    driverId: DRIVERS[0]!.id,
    customName: "المعلم",
    shiftMinutes: 10,
    accounts: Object.fromEntries(RIDES.map((ride) => [ride, emptyAccount()])) as Record<RideAccountKey, RideAccount>,
  };
}

/** Reads the save. Whatever is wrong falls back. Money from before the accounts goes to the tuk. */
export function readProfile(text: string | null, old: { wallet: number; earned: number } = { wallet: 0, earned: 0 }): PlayerProfile {
  const clean = createDefaultProfile();
  let raw: Partial<PlayerProfile> | null = null;
  try {
    raw = JSON.parse(text ?? "null") as Partial<PlayerProfile> | null;
  } catch {
    raw = null;
  }
  if (!raw || typeof raw !== "object") {
    const earned = Math.max(money(old.earned), money(old.wallet));
    clean.accounts.tuk = { wallet: money(old.wallet), earned, level: stageFor(earned).level, upgrades: {} };
    return clean;
  }
  if (DRIVERS.some((driver) => driver.id === raw.driverId)) clean.driverId = raw.driverId!;
  clean.customName = cleanName(raw.customName);
  if (SHIFT_CHOICES.includes(raw.shiftMinutes as ShiftMinutes)) clean.shiftMinutes = raw.shiftMinutes!;
  for (const ride of RIDES) {
    const saved = raw.accounts?.[ride];
    if (!saved || typeof saved !== "object") continue;
    const earned = money(saved.earned);
    const upgrades: Record<string, number> = {};
    for (const [id, level] of Object.entries(saved.upgrades ?? {})) if (typeof level === "number" && level > 0) upgrades[id] = Math.min(9, Math.trunc(level));
    clean.accounts[ride] = { wallet: money(saved.wallet), earned, level: stageFor(earned).level, upgrades };
  }
  return clean;
}

export function activeDriver(profile: PlayerProfile): DriverPreset {
  return DRIVERS.find((driver) => driver.id === profile.driverId) ?? DRIVERS[0]!;
}

/** About half of what a test driver earned in a minute on the finished game. An open shift aims for ten minutes of it. */
const PER_MINUTE: Record<RideAccountKey, number> = { tuk: 100, cargo: 60, bus: 80, micro: 110, car: 75, suv: 95, bicycle: 60, scooter: 100 };

export function shiftTargetFor(minutes: ShiftMinutes, ride: RideAccountKey, level: number): number {
  return Math.round(((minutes || 10) * PER_MINUTE[ride] * (1 + (level - 1) * 0.15)) / 10) * 10;
}

const BONUS_AT = 0.7;

/** Pays a quarter of the target, once, when the shift reaches 70 percent of it. */
export function checkTargetBonus(earnedInShift: number, target: number, alreadyPaid: boolean) {
  const ratio = target > 0 ? earnedInShift / target : 0;
  const triggered = !alreadyPaid && ratio >= BONUS_AT;
  return { triggered, bonus: triggered ? Math.round(target * 0.25) : 0, ratio };
}
