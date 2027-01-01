import { GARAGES } from "./fleet.ts";
import type { LifeStep } from "./life.ts";
import { arabic } from "./service-menu.ts";

/** One ladder over the three there were: the steps of a driver's life, fame, and the garage. It is counted, never saved. */
type Rank = {
  id: "day" | "osta" | "boss" | "fleet" | "business" | "notable";
  icon: string;
  name: string;
  color: number;
  /** What has to be there, all of it together. */
  life: number;
  fame: number;
  garage: number;
  /** Added to every fare. */
  fare: number;
  /** Added to the chance that an important customer asks for him. */
  vip: number;
  perk: string;
  /** The short film of the day he got there. */
  film: Pick<LifeStep, "film" | "story">;
};

export const RANKS: readonly Rank[] = [
  { id: "day", icon: "💪", name: "أرزقي", color: 0xb9c0c6, life: 0, fame: 0, garage: 0, fare: 0, vip: 0, perk: "بتبدأ من الشارع، ورزقك بشغل إيدك", film: { film: "home", story: "كل الكبار بدأوا من هنا." } },
  { id: "osta", icon: "🧢", name: "أسطى", color: 0x3f8fd0, life: 2, fame: 100, garage: 0, fare: 0.02, vip: 0, perk: "أجرة +٢٪ | أول عقد مع شركة", film: { film: "gift", story: "الناس بقت تسأل عليك بالاسم قبل ما تركب." } },
  { id: "boss", icon: "☕", name: "معلم", color: 0x2f9a5a, life: 4, fame: 300, garage: 0, fare: 0.03, vip: 0.03, perk: "أجرة +٣٪ | زباين VIP من غير شرط التقييم", film: { film: "feast", story: "كرسيك محجوز على القهوة، والشارع كله بياخد رأيك." } },
  { id: "fleet", icon: "🚚", name: "صاحب أسطول", color: 0xe0812f, life: 7, fame: 550, garage: 1, fare: 0.05, vip: 0.06, perk: "أجرة +٥٪ | عقدين في نفس الوقت", film: { film: "fleet", story: "مركباتك ماشية في الشوارع، وبيوت مفتوحة من شغلك." } },
  { id: "business", icon: "💼", name: "رجل أعمال", color: 0x8a4fb0, life: 9, fame: 950, garage: 2, fare: 0.065, vip: 0.09, perk: "أجرة +٦٫٥٪ | ٣ عقود في نفس الوقت", film: { film: "stage", story: "الشركات بتدوّر عليك، وكلمتك بقت عقد." } },
  { id: "notable", icon: "👑", name: "من كبار البلد", color: 0xf2c14e, life: 11, fame: 2000, garage: 3, fare: 0.08, vip: 0.12, perk: "أجرة +٨٪ | أكبر نصيب من زباين VIP", film: { film: "cup", story: "وصلت بالشغل والأمانة، والحتة كلها فرحانة بيك." } },
];

/** A woman who drives has her own words for it. */
const HERS: Partial<Record<Rank["id"], string>> = { day: "أرزقية", boss: "معلمة", fleet: "صاحبة أسطول", business: "سيدة أعمال" };
export const rankName = (rank: Rank, girl: boolean) => (girl && HERS[rank.id]) || rank.name;

export type Standing = { lifeStep: number; reputation: number; garage: number };
type Gap = { life: number; fame: number; garage: string };

const has = (rank: Rank, at: Standing) => at.lifeStep >= rank.life && at.reputation >= rank.fame && at.garage >= rank.garage;
const gapTo = (rank: Rank, at: Standing): Gap => ({
  life: Math.max(0, rank.life - at.lifeStep),
  fame: Math.max(0, rank.fame - at.reputation),
  garage: at.garage < rank.garage ? GARAGES[rank.garage]!.name : "",
});

/** Each rank needs more of everything than the one before, so the highest one he has the right to is his. */
export function rankOf(at: Standing) {
  const index = RANKS.filter((rank) => has(rank, at)).length - 1;
  const next = RANKS[index + 1] ?? null;
  return { level: index + 1, rank: RANKS[index]!, next, missing: next ? gapTo(next, at) : null };
}

/** What is missing, in words. */
export function missingText(gap: Gap) {
  const parts = [
    gap.life ? (gap.life === 1 ? "خطوة في رحلة كفاح" : gap.life === 2 ? "خطوتين في رحلة كفاح" : `${arabic(gap.life)} ${gap.life > 10 ? "خطوة" : "خطوات"} في رحلة كفاح`) : "",
    gap.fame ? `${arabic(gap.fame)} شهرة` : "",
    gap.garage,
  ].filter(Boolean);
  return parts.length > 1 ? `${parts.slice(0, -1).join("، ")} و${parts[parts.length - 1]}` : (parts[0] ?? "");
}

export const RANK_KEY = "hara-rank-seen-v1";
/** The last rank each driver was congratulated on. */
export type Seen = Record<string, number>;
export function readSeen(text: string | null): Seen {
  try {
    const raw = JSON.parse(text ?? "null") as unknown;
    if (!raw || typeof raw !== "object") return {};
    return Object.fromEntries(Object.entries(raw).filter(([, level]) => Number.isInteger(level) && level >= 1 && level <= RANKS.length)) as Seen;
  } catch {
    return {};
  }
}
/** The rank to celebrate now, if he has climbed since the last time. */
export const climbed = (seen: Seen, driver: string, level: number) => level > (seen[driver] ?? 1);

/** What people say when they get in, from the second rank on. Heard, not written. */
export const RANK_SAID: Record<Exclude<Rank["id"], "day">, { man: string; woman: string }> = {
  osta: { man: "الناس كلها بتقول شغلك نضيف يا أسطى!", woman: "جارتي قالت لي ماركبش غير معاك يا أسطى!" },
  boss: { man: "الحتة كلها بتحكي عن شغلك!", woman: "اسمك مسمّع في الشارع كله!" },
  fleet: { man: "مركباتك مالية الشوارع كلها!", woman: "كل ما أركب توك توك ألاقيه من عندك!" },
  business: { man: "ده الشركات كلها بتسأل عليك!", woman: "شفت صورتك في الجرنال امبارح!" },
  notable: { man: "يا بختي إني راكب معاك النهارده!", woman: "مش مصدقة إني راكبة مع حد من كبار البلد!" },
};
export const RANK_SPOKEN = Object.values(RANK_SAID).flatMap(({ man, woman }) => [{ voice: "man" as const, text: man }, { voice: "woman" as const, text: woman }]);
