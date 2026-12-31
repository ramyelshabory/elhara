export type MissionId = "drops" | "swerve" | "target" | "clean" | "money" | "vip" | "far" | "tip";
export type DailyMission = { id: MissionId; title: string; goal: number; progress: number; reward: number; claimed: boolean };
export type CareerState = {
  /** The day the missions belong to, like 2026-12-31. */
  day: string;
  reputation: number;
  totalKm: number;
  totalDrops: number;
  missions: DailyMission[];
};

const POOL: Array<Omit<DailyMission, "progress" | "claimed">> = [
  { id: "drops", title: "وصّل ٥ زباين", goal: 5, reward: 120 },
  { id: "swerve", title: "اعمل ٣ غرز تفرّح الزباين", goal: 3, reward: 150 },
  { id: "target", title: "اوصل لـ ٧٠٪ من هدف الوردية", goal: 1, reward: 200 },
  { id: "clean", title: "٤ توصيلات من غير خبطة", goal: 4, reward: 160 },
  { id: "money", title: "اكسب ٦٠٠ جنيه", goal: 600, reward: 150 },
  { id: "vip", title: "وصّل زبون VIP", goal: 1, reward: 180 },
  { id: "far", title: "٣ مشاوير بعيدة", goal: 3, reward: 140 },
  { id: "tip", title: "لمّ ١٠٠ جنيه بقشيش", goal: 100, reward: 140 },
];

export const dayKey = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

/** The same three missions for the whole day, and others tomorrow. The first day is always the three basics. */
export function createDailyMissions(day: string, first = false): DailyMission[] {
  const number = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000) || 0;
  const picked = first ? POOL.slice(0, 3) : [0, 1, 2].map((i) => POOL[(((number * 3 + i) % POOL.length) + POOL.length) % POOL.length]!);
  return picked.map((mission) => ({ ...mission, progress: 0, claimed: false }));
}

export const newCareer = (day: string): CareerState => ({ day, reputation: 0, totalKm: 0, totalDrops: 0, missions: createDailyMissions(day, true) });

const num = (value: unknown) => (typeof value === "number" && Number.isFinite(value) && value > 0 ? value : 0);

export function readCareer(text: string | null, day: string): CareerState {
  let raw: Partial<CareerState> | null = null;
  try {
    raw = JSON.parse(text ?? "null") as Partial<CareerState> | null;
  } catch {
    raw = null;
  }
  if (!raw || typeof raw !== "object") return newCareer(day);
  const state: CareerState = { day, reputation: Math.round(num(raw.reputation)), totalKm: num(raw.totalKm), totalDrops: Math.round(num(raw.totalDrops)), missions: createDailyMissions(day) };
  if (raw.day !== day || !Array.isArray(raw.missions)) return state;
  const saved = raw.missions.flatMap((item) => {
    const mission = POOL.find((entry) => entry.id === item?.id);
    return mission ? [{ ...mission, progress: Math.min(mission.goal, num(item.progress)), claimed: item.claimed === true }] : [];
  });
  if (saved.length === 3) state.missions = saved;
  return state;
}

/** Moves a mission on, and returns its reward at the moment it is finished. */
export function advanceMission(state: CareerState, id: MissionId, amount = 1): number {
  const mission = state.missions.find((item) => item.id === id);
  if (!mission || mission.claimed || amount <= 0) return 0;
  mission.progress = Math.min(mission.goal, mission.progress + amount);
  if (mission.progress < mission.goal) return 0;
  mission.claimed = true;
  state.reputation += 25;
  return mission.reward;
}

const RANKS = [
  { from: 0, name: "سواق جديد" },
  { from: 50, name: "معروف في الحتة" },
  { from: 150, name: "نجم الحارة" },
  { from: 350, name: "أشهر سواق في مصر" },
  { from: 700, name: "الكفاحتي" },
];

export function fameOf(reputation: number) {
  const at = RANKS.filter((rank) => reputation >= rank.from).length - 1;
  return { level: at + 1, name: RANKS[at]!.name, next: RANKS[at + 1]?.from ?? null };
}

export const vipChance = (reputation: number) => Math.min(0.45, 0.08 + reputation / 1000);
export const rollVipChance = (reputation: number, roll = Math.random()) => roll < vipChance(reputation);
export const VIP_FARE = 2.5;
export const VIP_COLOR = 0xffc928;
