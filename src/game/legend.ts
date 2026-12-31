import type { DriverPreset, RideAccountKey } from "./profile.ts";
import type { Goal, GoalKind, Place, Scene } from "./story.ts";
import { FIRM_EVENTS, ROAD_EVENTS, STAGE_EVENTS, type LegendChoice, type LegendEvent } from "./legend-events.ts";
import { NO_GAINS, type Gains } from "./vehicle-upgrades.ts";

/** "رحلة أبو بيسان الأسطورة": from a bicycle to the king of cars, oil and metals, in a thousand days. */
export const LEGEND_NAME = "رحلة أبو بيسان الأسطورة";
export const LEGEND_KEY = "hara-legend-v1";
export const LAST_DAY = 1000;
export const ABU: DriverPreset = {
  id: "abu",
  name: "أبو بيسان",
  gender: "boy",
  perk: "من الصفر للأسطورة",
  fuelFactor: 1,
  tipBonus: 1,
  swerveGrip: 1,
  person: "man1",
  shirt: 0x2f6b8f,
  voice: { pitch: 0.94, pace: 1.02, kind: "صوت راجل جدع" },
};

type Asset = { icon: string; name: string };
export type Stage = {
  id: string;
  icon: string;
  name: string;
  /** What people call him now. */
  rank: string;
  place: Place;
  /** Cash that opens the next stage. */
  target: number;
  /** The button that spends it. */
  next: string;
  /** What a plain day brings in. */
  base: number;
  ride?: RideAccountKey;
  drops?: number;
  assets?: Asset[];
};

const FIRM_BASE = 1500;
const GROWTH = 4;
/** A company costs this many of its own first days to grow out of. */
const REACH = 330;
const firm = (i: number) => {
  const base = FIRM_BASE * GROWTH ** i;
  return { base, target: Number((base * REACH).toPrecision(2)) };
};
const assets = (...list: string[]): Asset[] => list.map((text) => ({ icon: text.split(" ")[0]!, name: text.split(" ").slice(1).join(" ") }));

export const STAGES: Stage[] = [
  { id: "bicycle", icon: "🚲", name: "العجلة", rank: "طيار الحارة", place: "lane", ride: "bicycle", base: 260, target: 5000, drops: 60, next: "اشتري التروسيكل" },
  { id: "cargo", icon: "📦", name: "التروسيكل", rank: "نقّال الحي", place: "street", ride: "cargo", base: 400, target: 8000, drops: 70, next: "اشتري الاسكوتر" },
  { id: "scooter", icon: "🛵", name: "الاسكوتر", rank: "صاروخ البلد", place: "street", ride: "scooter", base: 460, target: 10000, drops: 80, next: "اشتري التوك توك" },
  { id: "tuk", icon: "🛺", name: "التوك توك", rank: "الأسطى أبو بيسان", place: "street", ride: "tuk", base: 560, target: 14000, drops: 90, next: "اشتري العربية الألماني" },
  { id: "german", icon: "🚘", name: "العربية الألماني", rank: "سواق كبار الزوار", place: "night", ride: "car", base: 800, target: 24000, drops: 100, next: "افتح معرض التأجير" },
  { id: "rental", icon: "🔑", name: "معرض تأجير العربيات", rank: "المعلم", place: "showroom", ...firm(0), next: "افتح معرض الزيرو", assets: assets("🚗 أسطول العربيات", "🧑‍💼 موظفين الحجز", "🔧 ورشة الصيانة", "📣 الدعاية") },
  { id: "showroom", icon: "✨", name: "معرض العربيات الزيرو", rank: "الحاج أبو بيسان", place: "showroom", ...firm(1), next: "ابدأ الاستيراد", assets: assets("🏬 مساحة العرض", "🤝 فريق البيع", "🏦 التقسيط", "🎁 خدمة بعد البيع") },
  { id: "import", icon: "🚢", name: "شركة الاستيراد", rank: "المستورد الكبير", place: "port", ...firm(2), next: "ابني مصنع التجميع", assets: assets("🚢 خطوط الشحن", "📦 المخازن", "📜 التوكيلات", "🚛 أسطول النقل") },
  { id: "assembly", icon: "🔩", name: "مصنع تجميع السيارات", rank: "صاحب المصنع", place: "factory", ...firm(3), next: "ابني مصنع التصنيع", assets: assets("🏭 خطوط التجميع", "🤖 روبوتات اللحام", "👷 تدريب العمال", "🔎 مراقبة الجودة") },
  { id: "maker", icon: "🏭", name: "مصنع تصنيع السيارات", rank: "رائد الصناعة", place: "factory", ...firm(4), next: "ابدأ التصدير", assets: assets("⚙️ مصنع الموتورات", "✏️ مركز التصميم", "🧪 معمل الاختبارات", "🛞 مصانع القطع") },
  { id: "export", icon: "🌍", name: "شركة التصدير", rank: "سفير الصناعة", place: "port", ...firm(5), next: "ابقى أسطورة مصر", assets: assets("⚓ رصيف خاص", "🗺️ وكلاء في الخارج", "🚢 أسطول بواخر", "🏷️ العلامة التجارية") },
  { id: "egypt", icon: "🇪🇬", name: "أسطورة السيارات في مصر", rank: "أسطورة مصر", place: "stage", ...firm(6), next: "انطلق لأفريقيا", assets: assets("🏢 فروع المحافظات", "🔌 محطات الشحن", "🎓 مدارس الصنايع", "🏁 فريق السباقات") },
  { id: "africa", icon: "🦁", name: "أسطورة السيارات في أفريقيا", rank: "أسطورة أفريقيا", place: "world", ...firm(7), next: "انطلق للعالم", assets: assets("🏭 مصانع القارة", "🛣️ مراكز الخدمة", "🚌 باصات المدن", "🤝 شراكات الدول") },
  { id: "world", icon: "🌐", name: "أسطورة السيارات في العالم", rank: "أسطورة العالم", place: "world", ...firm(8), next: "افتح مناجم المعادن", assets: assets("🧠 القيادة الذاتية", "🔋 مصانع البطاريات", "🏙️ فروع العواصم", "🛰️ شبكة الأقمار") },
  { id: "mines", icon: "⛏️", name: "مناجم المعادن النفيسة", rank: "صاحب المناجم", place: "mine", ...firm(9), next: "ادخل عالم البترول", assets: assets("🥇 مناجم الدهب", "💎 المعادن النادرة", "🦺 سلامة العمال", "🏦 الخزاين") },
  { id: "king", icon: "👑", name: "ملك السيارات والبترول والمعادن", rank: "الملك", place: "oil", ...firm(10), next: "البس التاج", assets: assets("🛢️ حقول البترول", "⛽ المصافي", "🚗 إمبراطورية السيارات", "☀️ الطاقة النضيفة") },
];

export type LegendState = {
  day: number;
  cash: number;
  earned: number;
  rep: number;
  stage: number;
  /** The day this stage began. */
  since: number;
  drops: number;
  levels: number[];
  upgrades: Partial<Record<RideAccountKey, Record<string, number>>>;
  workshop: string;
  fuel: number;
  body: number;
  boost: { share: number; days: number };
  /** The event on the table. It stays there until it is answered. */
  event: string | null;
  recent: string[];
  seen: string[];
  last: LegendLedger | null;
  /** The day he took the crown. */
  crown: number;
};
export type LegendLedger = { day: number; days: number; made: number; spent: number; bonus: number; how: "drove" | "rested" | "firm" };

export const newLegend = (): LegendState => ({
  day: 1, cash: 50, earned: 0, rep: 0, stage: 0, since: 1, drops: 0, levels: [0, 0, 0, 0], upgrades: {}, workshop: "", fuel: 60, body: 90,
  boost: { share: 0, days: 0 }, event: null, recent: [], seen: [], last: null, crown: 0,
});

export const stageOf = (state: LegendState) => STAGES[state.stage]!;
export const isFirm = (state: LegendState) => !stageOf(state).ride;
export const MAX_LEVEL = 10;

/** Large sums are said the way people say them. */
export function moneyText(value: number) {
  const digits = (n: number) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: n < 10 ? 2 : n < 100 ? 1 : 0 }).format(n);
  const size = Math.abs(value);
  if (size >= 1e12) return `${digits(value / 1e12)} تريليون ج`;
  if (size >= 1e9) return `${digits(value / 1e9)} مليار ج`;
  if (size >= 1e6) return `${digits(value / 1e6)} مليون ج`;
  return `${new Intl.NumberFormat("ar-EG").format(Math.round(value))} ج`;
}

const repShare = (state: LegendState) => Math.min(0.6, state.rep * 0.004);
const boostShare = (state: LegendState) => (state.boost.days > 0 ? state.boost.share : 0);

/** What the older companies still send home every day. */
export const holdings = (state: LegendState) => STAGES.slice(0, state.stage).reduce((sum, stage) => sum + (stage.ride ? 0 : stage.base * 0.8), 0);

/** What one day brings in without him at the wheel. */
export function dayIncome(state: LegendState) {
  const stage = stageOf(state);
  // A cousin takes the vehicle out and brings back less than half.
  if (stage.ride) return Math.round(stage.base * 0.45 * (1 + boostShare(state)));
  const grown = 1 + 0.3 * state.levels.reduce((sum, level) => sum + level, 0);
  return Math.round((stage.base * grown + holdings(state)) * (1 + repShare(state) + boostShare(state)));
}

/** One day in money, for weighing events. */
export const dayUnit = (state: LegendState) => (isFirm(state) ? dayIncome(state) : stageOf(state).base);
export const homeCost = (state: LegendState) => (isFirm(state) ? 0 : 60 + state.stage * 20);

export const levelPrice = (state: LegendState, asset: number) => (state.levels[asset]! >= MAX_LEVEL ? null : Number((stageOf(state).base * 5 * 1.33 ** state.levels[asset]!).toPrecision(2)));

export function buyLevel(state: LegendState, asset: number): LegendState | null {
  const price = levelPrice(state, asset);
  if (price === null || price > state.cash || !isFirm(state)) return null;
  return { ...state, cash: state.cash - price, levels: state.levels.map((level, i) => (i === asset ? level + 1 : level)) };
}

/** What is still missing before the next stage. */
export function toNext(state: LegendState) {
  const stage = stageOf(state);
  const cash = Math.max(0, stage.target - state.cash);
  const drops = Math.max(0, (stage.drops ?? 0) - state.drops);
  return { cash, drops, ready: !cash && !drops && !state.crown };
}

/** Spends the target and opens the next stage. At the last one it is the crown. */
export function rise(state: LegendState): LegendState | null {
  if (!toNext(state).ready) return null;
  const cash = state.cash - stageOf(state).target;
  if (state.stage === STAGES.length - 1) return { ...state, cash, crown: state.day, rep: state.rep + 20 };
  return { ...state, cash, stage: state.stage + 1, since: state.day, drops: 0, levels: [0, 0, 0, 0], boost: { share: 0, days: 0 }, event: null, last: null, rep: state.rep + 3, fuel: 80, body: 95 };
}

const eventsOf = (state: LegendState) => [...(STAGE_EVENTS[stageOf(state).id] ?? []), ...(isFirm(state) ? FIRM_EVENTS : ROAD_EVENTS)];
export const eventNow = (state: LegendState): LegendEvent | null => (state.event ? eventsOf(state).find((event) => event.id === state.event) ?? null : null);

/** The night: the calendar moves, and tomorrow may bring something. */
function turnDay(state: LegendState, rand: () => number): LegendState {
  const next: LegendState = {
    ...state,
    day: state.day + 1,
    boost: state.boost.days > 1 ? { ...state.boost, days: state.boost.days - 1 } : { share: 0, days: 0 },
  };
  if (rand() < 0.3) {
    const pool = eventsOf(next);
    const fresh = pool.filter((event) => !state.recent.includes(event.id));
    const pick = (fresh.length ? fresh : pool)[Math.floor(rand() * (fresh.length || pool.length))]!;
    next.event = pick.id;
    next.recent = [...state.recent, pick.id].slice(-Math.floor(pool.length * 0.7));
  }
  return next;
}

/** Lets days go by until something happens, at most `most` of them. */
export function passDays(state: LegendState, most: number, rand: () => number = Math.random): LegendState {
  let now = state;
  let made = 0;
  let spent = 0;
  let days = 0;
  const wasReady = toNext(state).ready;
  while (days < most && !now.event) {
    const income = dayIncome(now);
    const home = homeCost(now);
    made += income;
    spent += home;
    now = turnDay({ ...now, cash: Math.max(0, now.cash + income - home), earned: now.earned + income, drops: now.drops + (isFirm(now) ? 0 : 2) }, rand);
    days += 1;
    if (now.day === LAST_DAY || nextLegendScene(now) || (!wasReady && toNext(now).ready)) break;
  }
  return { ...now, last: { day: state.day, days, made, spent, bonus: 0, how: isFirm(state) ? "firm" : "rested" } };
}

export type LegendPlan = { track: string; weather: "sunny" | "hot" | "rainy" | "cloudy" | "dust"; rival: boolean; goal: Goal };
const ROADS = ["hara", "road9", "shubra", "hara", "ninety", "mehwar", "alex-corniche"];
const SKIES = ["sunny", "hot", "sunny", "cloudy", "rainy", "sunny", "dust", "sunny"] as const;

/** Today's work at the wheel. Goals grow with the days on the same vehicle. */
export function legendPlan(state: LegendState): LegendPlan {
  const on = state.day - state.since;
  const more = Math.min(3, Math.floor(on / 6));
  const ask = Math.round((stageOf(state).ride ? stageOf(state).base : 700) * (0.8 + more * 0.15) / 10) * 10;
  const n = (value: number) => new Intl.NumberFormat("ar-EG").format(value);
  const goals: Goal[] = [
    { kind: "drops", amount: 3 + more, text: `${n(3 + more)} توصيلات` },
    { kind: "money", amount: ask, text: `اكسب ${n(ask)} جنيه` },
    { kind: "clean", amount: 3, text: `${n(3)} مشاوير من غير خبطات` },
    { kind: "tip", amount: 40 + more * 15, text: `اجمع ${n(40 + more * 15)} جنيه بقشيش` },
  ];
  return { track: ROADS[state.day % ROADS.length]!, weather: SKIES[state.day % SKIES.length]!, rival: state.day > 5 && state.day % 3 === 0, goal: goals[state.day % goals.length]! };
}

export const goalPay = (state: LegendState) => (isFirm(state) ? Math.round(dayIncome(state) * 0.5) : Math.round((stageOf(state).base * 0.3) / 10) * 10);

/** Closes a day he spent driving. The boss's own shift is worth much more to the company than its fares. */
export function driveDay(state: LegendState, shift: { wallet: number; made: number; drops: number; fuel: number; body: number; tally: Record<GoalKind, number> }, rand: () => number = Math.random): LegendState {
  const { goal } = legendPlan(state);
  const met = shift.tally[goal.kind] >= goal.amount;
  const bonus = met ? goalPay(state) : 0;
  const home = homeCost(state);
  const own = isFirm(state) ? Math.round(dayIncome(state) * (1 + Math.min(1.5, shift.made / 600))) : Math.round(shift.made);
  const cash = isFirm(state) ? state.cash + own + bonus : Math.max(0, Math.round(shift.wallet) + bonus - home);
  const next = turnDay({ ...state, cash, earned: state.earned + own, drops: state.drops + shift.drops, rep: state.rep + (met ? 1 : 0), fuel: Math.max(20, shift.fuel), body: Math.max(25, shift.body) }, rand);
  return { ...next, last: { day: state.day, days: 1, made: own, spent: home, bonus, how: "drove" } };
}

/** What a choice did, in the words the player reads. */
export function answer(state: LegendState, choice: LegendChoice, rand: () => number = Math.random): { state: LegendState; text: string; money: number } {
  const bad = !!choice.risk && rand() < choice.risk[0];
  const money = Math.round((bad ? choice.risk![1] : choice.money ?? 0) * dayUnit(state));
  const real = Math.max(-state.cash, money);
  return {
    text: bad ? choice.risk![2] : choice.result,
    money: real,
    state: {
      ...state,
      cash: state.cash + real,
      rep: Math.max(0, state.rep + (bad ? 0 : choice.rep ?? 0)),
      boost: !bad && choice.boost ? { share: choice.boost[0], days: choice.boost[1] } : state.boost,
      event: null,
    },
  };
}

/** The better vehicles are paid better, and a known face more so. */
export function legendGains(state: LegendState): Gains {
  const fare = [0, 0, 0.05, 0.1, 0.7][state.stage] ?? 0.7;
  return { ...NO_GAINS, fare: fare + Math.min(0.2, state.rep * 0.004) + boostShare(state) };
}

type LegendScene = Scene & { at: (state: LegendState) => boolean };
const scene = (id: string, title: string, place: Place, at: (state: LegendState) => boolean, ...lines: Array<[Scene["lines"][number]["who"], string]>): LegendScene => ({
  id, title, place, at, chapter: 0, when: () => false, lines: lines.map(([who, text]) => ({ who, text })),
});
const on = (stage: number) => (state: LegendState) => state.stage === stage;
const after = (day: number) => (state: LegendState) => state.day >= day;

export const LEGEND_SCENES: LegendScene[] = [
  scene("s0", "عجلة وحلم", "lane", on(0),
    ["abu", "كل اللي معايا خمسين جنيه وعجلة قديمة يا أسطى سيد."],
    ["sayed", "العجلة دي شالت أبوك، وهتشيلك. بس بدّل بقلبك!"],
    ["bisan", "بابا، هو انت هتبقى أغنى واحد في الدنيا؟"],
    ["abu", "هبدأ بأول توصيلة يا بيسان، والباقي حساب!"]),
  scene("s1", "تلات عجلات", "street", on(1),
    ["sayed", "عجلة زيادة يعني رزق زيادة. مبروك التروسيكل!"],
    ["abu", "كان نفسي أشيل طلبات، بقيت أشيل بيوت كاملة."],
    ["om", "بس ضهرك يا أبو بيسان! الفلوس بتيجي والضهر لأ."]),
  scene("s2", "أسرع من الزحمة", "street", on(2),
    ["bisan", "الاسكوتر ده لونه حلو يا بابا! أركب وراك؟"],
    ["abu", "بالخوذة وعلى مهلنا، وبعدها على الشغل."],
    ["hamo", "اسكوتر؟ أنا عندي تلاتة! وريني هتلحقني إزاي."]),
  scene("s3", "ملك الحارة", "street", on(3),
    ["sayed", "توك توك باسمك؟ ده انت كبرت يا واد!"],
    ["abu", "لسه يا أسطى، ده أنا يا دوب بسخّن."],
    ["om", "كتبت في الكراسة كل جنيه. فاضل حلم العربية."]),
  scene("s4", "الألماني", "night", on(4),
    ["abu", "عربية ألماني سودا، وأنا اللي ماسك الدركسيون!"],
    ["om", "افتكر العجلة وانت سايق، عشان متنساش الطريق."],
    ["raed", "سواقتك هادية وكلامك موزون. ليه متبقاش صاحب شغل؟"]),
  scene("s5", "أول يافطة", "showroom", on(5),
    ["abu", "معرض أبو بيسان لتأجير العربيات. اقريها تاني يا بيسان!"],
    ["bisan", "أبو بيسان! يعني اسمي على اليافطة؟"],
    ["om", "من النهارده انت بتدير، مش بتسوق بس. ركّز في الأرقام."]),
  scene("s6", "ريحة الجديد", "showroom", on(6),
    ["abu", "عربيات زيرو بالكيس بتاعها، محدش قعد فيها قبلك!"],
    ["hamo", "انت سبقتني المرة دي يا أبو بيسان. بس السوق طويل."],
    ["abu", "السوق طويل، والنفس عندي أطول."]),
  scene("s7", "البحر بيجيب رزق", "port", on(7),
    ["fouad", "أول باخرة باسمك دخلت الميناء يا فندم."],
    ["abu", "زمان كنت بستنى الزبون على الرصيف، ودلوقتي بستنى باخرة!"],
    ["om", "رصيف عن رصيف يفرق يا حبيبي."]),
  scene("s8", "أول خط إنتاج", "factory", on(8),
    ["laila", "الخط جاهز يا فندم. نبدأ بعشر عربيات في اليوم؟"],
    ["abu", "نبدأ بواحدة مظبوطة، والعشرة هييجوا لوحدهم."],
    ["laila", "أول مرة أشوف صاحب مصنع بيربط المسامير بإيده!"]),
  scene("s9", "صنع في مصر", "factory", on(9),
    ["laila", "الموتور والهيكل والكراسي، كله شغل إيدينا."],
    ["abu", "اكتبوها على الشنطة بخط كبير: صُنع في مصر."],
    ["sayed", "أنا عيني دمّعت يا واد، والسبب ريحة اللحام طبعاً!"]),
  scene("s10", "الدنيا بتطلبنا", "port", on(10),
    ["fouad", "تلات دول طالبين خمس تلاف عربية قبل الصيف."],
    ["abu", "كنا بنستورد، وبقينا نصدّر. البحر هو هو، والمركب اتعدلت!"],
    ["bisan", "أنا حطيت رسالة صغيرة في كل عربية يا بابا."]),
  scene("s11", "أسطورة مصر", "stage", on(11),
    ["tv", "معانا الليلة الراجل اللي بدأ بعجلة، وبقى أسطورة العربيات في مصر!"],
    ["abu", "العجلة لسه عندي، وكل أسبوع بلف بيها في الحارة."],
    ["hamo", "أنا كنت منافسه زمان، ودلوقتي بشتغل معاه وفخور!"]),
  scene("s12", "قارة بحالها", "world", on(12),
    ["fouad", "من القاهرة لكيب تاون، عربياتنا في كل طريق."],
    ["abu", "القارة دي مش سوق، دي عيلة كبيرة ومحتاجة طرق."],
    ["laila", "يبقى نصمم عربية تحب التراب زي ما بتحب الأسفلت."]),
  scene("s13", "العالم بيتفرج", "world", on(13),
    ["tv", "الشركة المصرية بقت رقم واحد في العالم، وصاحبها بيقول: لسه بنبدأ!"],
    ["bisan", "بابا، أنا اتخرجت، وعايزة أشتغل معاك من أول السلم."],
    ["abu", "السلم بيبدأ من العجلة يا بيسان. جاهزة تبدّلي؟"]),
  scene("s14", "تحت الأرض دهب", "mine", on(14),
    ["laila", "البطاريات محتاجة معادن، والمعادن هنا تحت رجلينا."],
    ["abu", "نحفر بشويش، ونرجّع للأرض أكتر ما ناخد منها."],
    ["sayed", "أنا بقى عايز مسمار دهب للعجلة القديمة!"]),
  scene("s15", "على باب القمة", "oil", on(15),
    ["fouad", "السيارات والمعادن معانا، وفاضل البترول والتاج."],
    ["bisan", "وأنا هبدأ أكبر حقل شمس في العالم، عشان اللي بعدنا."],
    ["abu", "كنت بحلم أبقى أغنى واحد، طلع الحلم إني أبقى أبوكي."]),
  scene("d100", "مية يوم", "home", after(100),
    ["bisan", "رسمتك يا بابا وانت ماسك الشمس بإيدك!"],
    ["abu", "وأنا ماسكها إزاي وإيدي كلها شحم؟"],
    ["om", "الشحم ده أشرف من أي خاتم."]),
  scene("d250", "ربع الطريق", "home", after(250),
    ["om", "بقالك أسبوع بتتعشى وانت بتبص في الموبايل."],
    ["abu", "عندك حق. الشغل يستنى، والملوخية لأ!"]),
  scene("d400", "بيسان بتسأل", "home", after(400),
    ["bisan", "المدرّسة سألت: قدوتك مين؟ كتبت: راجل بيصحى قبل الشمس."],
    ["abu", "طب والراجل ده عارف إنه قدوة؟"],
    ["bisan", "لأ، هو مشغول. فقولت أقوله بنفسي."]),
  scene("d500", "نص الرحلة", "lane", after(500),
    ["sayed", "خمسميت يوم! والورشة لسه زي ما هي، والشاي زي ما هو."],
    ["abu", "عشان كده باجي هنا يا أسطى. عشان أفتكر أنا مين."]),
  scene("d700", "ليلة صعبة", "night", after(700),
    ["abu", "ساعات بحس إني تعبت يا أم بيسان، وإن الحمل تقيل."],
    ["om", "الحمل بيتشال اتنين. سوا بدأنا وسوا هنكمّل."]),
  scene("d850", "العجلة القديمة", "lane", after(850),
    ["bisan", "لقيت عجلتك في المخزن، والجرس لسه بيرن!"],
    ["abu", "سيبي الجرس زي ما هو، ده أول مدير كان عندي."]),
  scene("crown", "الملك", "stage", (state) => state.crown > 0,
    ["tv", "من عجلة بخمسين جنيه، لملك السيارات والبترول والمعادن في العالم!"],
    ["hamo", "أنا قولت من الأول إنه هيوصل. ماشي، من تاني يوم!"],
    ["bisan", "يا بابا، فاكر لما سألتك هتبقى أغنى واحد في الدنيا؟"],
    ["abu", "كنت أغنى واحد من يومها يا بيسان، بس الدنيا لسه عارفة."]),
  scene("d1000", "اليوم الألف", "lane", after(LAST_DAY),
    ["sayed", "ألف يوم يا أبو بيسان! تشرب شاي؟"],
    ["abu", "أشرب، وبعدها ألف بالعجلة لفة، وأبدأ يوم ألف وواحد."]),
];

export const nextLegendScene = (state: LegendState): LegendScene | null => LEGEND_SCENES.find((item) => !state.seen.includes(item.id) && item.at(state)) ?? null;
export const LEGEND_SPOKEN = LEGEND_SCENES.flatMap((item) => item.lines);

const num = (value: unknown, low: number, high: number, fallback: number) => (typeof value === "number" && Number.isFinite(value) ? Math.min(high, Math.max(low, Math.round(value))) : fallback);
const words = (value: unknown) => (Array.isArray(value) ? value.filter((item): item is string => typeof item === "string").slice(0, 200) : []);

/** Null when the journey has not begun, or the save can't be read. */
export function readLegend(text: string | null): LegendState | null {
  try {
    const raw = JSON.parse(text ?? "null") as Partial<LegendState> | null;
    if (!raw || typeof raw.day !== "number") return null;
    const clean = newLegend();
    const stage = num(raw.stage, 0, STAGES.length - 1, 0);
    const upgrades: LegendState["upgrades"] = {};
    for (const { ride } of STAGES) {
      if (!ride) continue;
      const own: Record<string, number> = {};
      for (const [id, level] of Object.entries(raw.upgrades?.[ride] ?? {})) if (typeof level === "number" && level > 0) own[id] = Math.min(9, Math.trunc(level));
      if (Object.keys(own).length) upgrades[ride] = own;
    }
    const share = raw.boost?.share;
    return {
      day: num(raw.day, 1, 99999, 1),
      cash: num(raw.cash, 0, 1e15, clean.cash),
      earned: num(raw.earned, 0, 9e15, 0),
      rep: num(raw.rep, 0, 1e5, 0),
      stage,
      since: num(raw.since, 1, 99999, 1),
      drops: num(raw.drops, 0, 1e6, 0),
      levels: [0, 1, 2, 3].map((i) => num(raw.levels?.[i], 0, MAX_LEVEL, 0)),
      upgrades,
      workshop: typeof raw.workshop === "string" ? raw.workshop : "",
      fuel: num(raw.fuel, 0, 100, clean.fuel),
      body: num(raw.body, 0, 100, clean.body),
      boost: { share: typeof share === "number" && Math.abs(share) <= 1 ? share : 0, days: num(raw.boost?.days, 0, 100, 0) },
      event: typeof raw.event === "string" ? raw.event : null,
      recent: words(raw.recent),
      seen: words(raw.seen),
      last: raw.last && typeof raw.last === "object" && typeof raw.last.day === "number" ? raw.last : null,
      crown: num(raw.crown, 0, 99999, 0),
    };
  } catch {
    return null;
  }
}
