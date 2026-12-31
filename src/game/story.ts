import type { DriverPreset } from "./profile.ts";
import { NO_GAINS, type Gains } from "./vehicle-upgrades.ts";

/** "المدير": a bank manager loses his job and starts again as a driver in his own car. This file is the rules and the words. */
export const HERO: DriverPreset = {
  id: "hero",
  name: "الأستاذ شريف",
  gender: "boy",
  perk: "مدير بنك سابق",
  fuelFactor: 1,
  tipBonus: 1,
  swerveGrip: 1,
  person: "man1",
  shirt: 0x232a38,
  voice: { pitch: 0.96, pace: 0.98, kind: "صوت راجل هادي" },
};
export const CASUAL_SHIRT = 0x7fa6c9;
export const STORY_KEY = "hara-story-v1";
export const STORY_CAR = "car-lux";
export const STORY_MINUTES = 3;

export type PersonId = "sharif" | "boss" | "noha" | "saber" | "hossam" | "hala" | "hamo" | "raed" | "abu" | "om" | "bisan" | "sayed" | "laila" | "fouad" | "tv";
export const CAST: Record<PersonId, { name: string; voice: "man" | "woman" }> = {
  sharif: { name: "شريف", voice: "man" },
  boss: { name: "رئيس القطاع", voice: "man" },
  noha: { name: "نهى", voice: "woman" },
  saber: { name: "عم صابر السايس", voice: "man" },
  hossam: { name: "حسام", voice: "man" },
  hala: { name: "هالة من التحصيل", voice: "woman" },
  hamo: { name: "حمو", voice: "man" },
  raed: { name: "رائد بيه", voice: "man" },
  abu: { name: "أبو بيسان", voice: "man" },
  om: { name: "أم بيسان", voice: "woman" },
  bisan: { name: "بيسان", voice: "woman" },
  sayed: { name: "الأسطى سيد", voice: "man" },
  laila: { name: "المهندسة ليلى", voice: "woman" },
  fouad: { name: "المستشار فؤاد", voice: "man" },
  tv: { name: "المذيعة", voice: "woman" },
};

export type StoryState = {
  day: number;
  wallet: number;
  earned: number;
  debt: number;
  /** The last day to clear the debt without a fine. */
  due: number;
  rep: number;
  flags: string[];
  seen: string[];
  upgrades: Record<string, number>;
  /** The saved workshop, as text, read by the workshop's own reader. */
  workshop: string;
  fuel: number;
  body: number;
  last: Ledger | null;
};
export type Ledger = { day: number; made: number; goal: boolean; reward: number; house: number; fine: number };

export const DEBT = 3000;
export const newStory = (): StoryState => ({ day: 1, wallet: 0, earned: 0, debt: DEBT, due: 8, rep: 0, flags: [], seen: [], upgrades: {}, workshop: "", fuel: 60, body: 85, last: null });

type Effect = { money?: number; debt?: number; rep?: number; flag?: string };
export type Choice = { id: string; label: string; note: string; effect: Effect };
export type Place = "bank" | "home" | "street" | "night" | "road" | "lane" | "showroom" | "port" | "factory" | "stage" | "world" | "mine" | "oil";
export type Scene = {
  id: string;
  /** 0 is the long journey, which counts days instead. */
  chapter: 0 | 1 | 2;
  title: string;
  place: Place;
  when: (state: StoryState) => boolean;
  lines: Array<{ who: PersonId; text: string }>;
  choices?: Choice[];
  effect?: Effect;
  /** What the scene changed, when there was nothing to choose. */
  note?: string;
};

const has = (state: StoryState, flag: string) => state.flags.includes(flag);

export const SCENES: Scene[] = [
  {
    id: "fired", chapter: 1, title: "آخر يوم في البنك", place: "bank", when: (s) => s.day === 1,
    lines: [
      { who: "boss", text: "يا أستاذ شريف، البنك بيقفل فروع، وفرعك واحد منهم." },
      { who: "sharif", text: "خمستاشر سنة شغل، والكلام خلص في خمس دقايق؟" },
      { who: "boss", text: "القرار مش بإيدي. سيب مفتاح المكتب وانت خارج." },
      { who: "sharif", text: "المفتاح أهو. بس الخبرة هاخدها معايا." },
    ],
  },
  {
    id: "home", chapter: 1, title: "الباب اللي بيتفتح بهدوء", place: "home", when: (s) => s.day === 1,
    lines: [
      { who: "noha", text: "رجعت بدري النهارده يا شريف؟ وإيه الكرتونة دي؟" },
      { who: "sharif", text: "دي حاجات من المكتب، قولت أروّقه شوية." },
      { who: "noha", text: "طيب، قسط العربية والمدرسة ميعادهم قرّب." },
    ],
    choices: [
      { id: "truth", label: "احكي لها الحقيقة", note: "نهى طلّعت ٣٠٠ جنيه من تحويشتها", effect: { money: 300, flag: "truth" } },
      { id: "hide", label: "خبّي عليها دلوقتي", note: "الموضوع لسه سر، بس لحد إمتى؟", effect: { flag: "hide" } },
    ],
  },
  {
    id: "car", chapter: 1, title: "الألماني نازل الشارع", place: "street", when: (s) => s.day === 1,
    lines: [
      { who: "saber", text: "العربية الألماني دي واقفة تاكل تراب يا أستاذ!" },
      { who: "sharif", text: "دي آخر حاجة فاضلة من أيام البنك يا عم صابر." },
      { who: "saber", text: "طب ما تشتغل عليها تاكسي، والرزق على قد الحركة!" },
      { who: "sharif", text: "أنا؟ سواق تاكسي؟ طب والناس تقول إيه؟" },
      { who: "saber", text: "هيقولوا راجل بيصرف على بيته، ودي أحسن كلمة." },
    ],
    choices: [
      { id: "suit", label: "انزل بالبدلة", note: "الزباين بيحترموك: بقشيش +١٠٪", effect: { flag: "suit" } },
      { id: "casual", label: "انزل بقميص عادي", note: "شكلك ابن سوق: أجرة +٥٪", effect: { flag: "casual" } },
    ],
  },
  {
    id: "first-night", chapter: 2, title: "أول فلوس بعرق جديد", place: "night", when: (s) => s.day >= 2,
    lines: [
      { who: "sharif", text: "كنت بمضي على ملايين، والنهارده فرحان بفكة!" },
      { who: "saber", text: "عشان الفكة دي بتاعتك انت يا أستاذ." },
      { who: "hala", text: "مساء الخير يا فندم، معاك هالة من التحصيل. عليك تلات تلاف جنيه." },
      { who: "sharif", text: "أنا اللي كنت بكتب الجملة دي زمان. هسدد، اديني أسبوع." },
    ],
  },
  {
    id: "hossam", chapter: 2, title: "زبون يعرفك", place: "road", when: (s) => s.day >= 3,
    lines: [
      { who: "hossam", text: "أستاذ شريف؟! حضرتك اللي سايق؟" },
      { who: "sharif", text: "أيوه يا حسام. اربط الحزام، ومن غير تقارير لو سمحت." },
      { who: "hossam", text: "ده انت اللي علمتني الشغل كله يا أستاذ!" },
    ],
    choices: [
      { id: "free", label: "المشوار ده على حسابي", note: "حسام مش هينسى الجميل. سمعة +٢", effect: { rep: 2, flag: "hossam" } },
      { id: "paid", label: "العداد شغال على الكل", note: "حسام دفع ٨٠ جنيه وهو بيضحك", effect: { money: 80 } },
    ],
  },
  {
    id: "hamo", chapter: 2, title: "الموقف ده له صاحب", place: "street", when: (s) => s.day >= 4,
    lines: [
      { who: "hamo", text: "إيه يا باشا، تايه؟ الموقف ده بتاعي أنا!" },
      { who: "sharif", text: "الموقف بتاع الشارع، والزبون بتاع اللي يحترمه." },
      { who: "hamo", text: "كلامك حلو يا بدلة. نشوف مين هيروّح جيبه مليان!" },
    ],
    choices: [
      { id: "deal", label: "اتفاوض معاه", note: "دفعت ٦٠ جنيه قهوة، وحمو بعيد عنك يومين", effect: { money: -60, flag: "deal" } },
      { id: "fight", label: "المنافسة في الشارع", note: "حمو هيخطف زباينك، بس الكل بيتكلم عنك. سمعة +٢", effect: { rep: 2, flag: "fight" } },
    ],
  },
  {
    id: "learn", chapter: 2, title: "المدير بيذاكر", place: "home", when: (s) => s.day >= 5,
    lines: [
      { who: "sharif", text: "طول عمري بقول للموظفين طوّروا نفسكم. جه دوري!" },
      { who: "noha", text: "كورس واحد بس، الميزانية على قدها يا سيادة المدير." },
    ],
    choices: [
      { id: "english", label: "إنجليزي للسياح · ١٥٠ ج", note: "بقشيش السياح الأجانب +٥٠٪", effect: { money: -150, flag: "english" } },
      { id: "manage", label: "إدارة مصاريف · ١٥٠ ج", note: "مصاريف البيت أقل ٣٠ جنيه كل يوم", effect: { money: -150, flag: "manage" } },
      { id: "later", label: "مش وقته، الفلوس للقسط", note: "الكتب هتستنى", effect: {} },
    ],
  },
  {
    id: "secret-out", chapter: 2, title: "السر طلع", place: "home", when: (s) => s.day >= 6 && has(s, "hide"),
    lines: [
      { who: "noha", text: "جارتنا ركبت معاك امبارح يا شريف. ليه خبّيت عليّا؟" },
      { who: "sharif", text: "خُفت تشوفيني صغير." },
      { who: "noha", text: "الصغير اللي يستخبى. المرة الجاية نشيلها سوا." },
    ],
    effect: { rep: -1, flag: "truth-late" },
    note: "نهى زعلانة شوية، بس بقت معاك. سمعة −١",
  },
  {
    id: "sandwich", chapter: 2, title: "ساندوتش من البيت", place: "home", when: (s) => s.day >= 6 && has(s, "truth"),
    lines: [
      { who: "noha", text: "خد، ده فطارك، وده مصروف بنزين من تحويشتي." },
      { who: "sharif", text: "انتي أحسن مستثمر قابلته في حياتي!" },
    ],
    effect: { money: 120 },
    note: "نهى حطت في جيبك ١٢٠ جنيه",
  },
  {
    id: "favor", chapter: 2, title: "الجميل بيرجع", place: "road", when: (s) => s.day >= 7 && has(s, "hossam"),
    lines: [
      { who: "hossam", text: "يا أستاذ، زمايلي كلهم عايزين يركبوا معاك كل يوم الصبح!" },
      { who: "sharif", text: "يعني بقى عندي عملاء دايمين؟ ده أول عقد!" },
    ],
    effect: { money: 200, rep: 1 },
    note: "اشتراك زمايل حسام: +٢٠٠ جنيه. سمعة +١",
  },
  {
    id: "overdue", chapter: 2, title: "الميعاد فات", place: "night", when: (s) => has(s, "late") && s.debt > 0,
    lines: [
      { who: "hala", text: "الميعاد عدّى يا فندم، واتحسبت غرامة تأخير." },
      { who: "sharif", text: "عارف البند ده كويس، أنا اللي كنت بشرحه. هكمّل." },
    ],
  },
  {
    id: "paid-off", chapter: 2, title: "آخر قسط", place: "night", when: (s) => s.debt === 0,
    lines: [
      { who: "hala", text: "كده الحساب اتقفل يا فندم. مبروك!" },
      { who: "sharif", text: "أول مرة أفرح برسالة من البنك!" },
      { who: "raed", text: "انت اللي سايق الألماني السودا؟ سواقتك محترمة." },
      { who: "sharif", text: "تحت أمرك يا فندم. مشوار ولا شغل؟" },
      { who: "raed", text: "شغل. خد الكارت ده، وكلمني بكرة الصبح." },
    ],
    effect: { rep: 3, flag: "chapter3" },
    note: "سمعة +٣، وكارت رائد بيه في جيبك",
  },
];

/** The next scene to play before the player drives. */
export const nextScene = (state: StoryState) => SCENES.find((scene) => !state.seen.includes(scene.id) && scene.when(state)) ?? null;

const change = (state: StoryState, effect: Effect): StoryState => ({
  ...state,
  wallet: Math.max(0, state.wallet + (effect.money ?? 0)),
  rep: Math.max(0, state.rep + (effect.rep ?? 0)),
  flags: effect.flag && !has(state, effect.flag) ? [...state.flags, effect.flag] : state.flags,
});

export const canChoose = (wallet: number, choice: Choice) => wallet + (choice.effect.money ?? 0) >= 0;

export function endScene(state: StoryState, scene: Scene, choice?: Choice): StoryState {
  let next: StoryState = { ...state, seen: [...state.seen, scene.id] };
  if (scene.effect) next = change(next, scene.effect);
  if (choice) next = change(next, choice.effect);
  return next;
}

export type GoalKind = "drops" | "money" | "clean" | "tip";
export type Goal = { kind: GoalKind; amount: number; text: string };
export type DayPlan = { track: string; weather: "sunny" | "hot" | "rainy" | "cloudy" | "dust"; rival: boolean; goal: Goal };

const GOALS: Goal[] = [
  { kind: "drops", amount: 3, text: "وصّل ٣ زباين" },
  { kind: "money", amount: 250, text: "اكسب ٢٥٠ جنيه" },
  { kind: "clean", amount: 3, text: "٣ مشاوير من غير خبطات" },
  { kind: "drops", amount: 5, text: "وصّل ٥ زباين" },
  { kind: "tip", amount: 60, text: "اجمع ٦٠ جنيه بقشيش" },
  { kind: "money", amount: 350, text: "اكسب ٣٥٠ جنيه" },
];
const ROADS = ["hara", "hara", "road9", "shubra", "ninety", "mehwar", "alex-corniche"];
const SKIES = ["sunny", "sunny", "hot", "cloudy", "sunny", "rainy", "sunny"] as const;

/** Where the day is, and what makes it a good one. */
export function dayPlan(state: StoryState): DayPlan {
  const i = state.day - 1;
  const quiet = has(state, "deal") && state.day <= 5;
  return { track: ROADS[i % ROADS.length]!, weather: SKIES[i % SKIES.length]!, rival: state.day >= 4 && !quiet, goal: GOALS[i % GOALS.length]! };
}

export const houseCost = (state: StoryState) => (has(state, "manage") ? 50 : 80);
export const GOAL_PAY = 80;

/** Closes the day: the goal, the house, and the fine when the debt is late. */
export function endDay(state: StoryState, shift: { wallet: number; earned: number; made: number; fuel: number; body: number; tally: Record<GoalKind, number> }): StoryState {
  const { goal } = dayPlan(state);
  const met = shift.tally[goal.kind] >= goal.amount;
  const house = houseCost(state);
  const reward = met ? GOAL_PAY : 0;
  const late = state.debt > 0 && state.day >= state.due;
  const fine = late ? Math.round(state.debt * 0.1) : 0;
  return {
    ...state,
    day: state.day + 1,
    wallet: Math.max(0, Math.round(shift.wallet) + reward - house),
    earned: Math.round(shift.earned),
    debt: state.debt + fine,
    due: late ? state.due + 3 : state.due,
    rep: state.rep + (met ? 1 : 0),
    flags: late && !has(state, "late") ? [...state.flags, "late"] : state.flags,
    // عم صابر never lets the car start a day with an empty tank.
    fuel: Math.max(20, shift.fuel),
    body: shift.body,
    last: { day: state.day, made: Math.round(shift.made), goal: met, reward, house, fine },
  };
}

export function payDebt(state: StoryState, amount: number): StoryState {
  const paid = Math.max(0, Math.min(Math.round(amount), state.wallet, state.debt));
  return { ...state, wallet: state.wallet - paid, debt: state.debt - paid };
}

export const chapterOf = (state: StoryState) => (state.day === 1 ? { n: 1, title: "آخر يوم" } : { n: 2, title: "أستاذ على الطريق" });

/** What his name, his clothes and his courses add. `abroad` is true while a visitor is on board. */
export function storyGains(state: StoryState, abroad: boolean): Gains {
  return {
    ...NO_GAINS,
    fare: Math.min(0.2, state.rep * 0.01) + (has(state, "casual") ? 0.05 : 0),
    tip: (has(state, "suit") ? 0.1 : 0) + (abroad && has(state, "english") ? 0.5 : 0),
  };
}

const num = (value: unknown, low: number, high: number, fallback: number) => (typeof value === "number" && Number.isFinite(value) ? Math.min(high, Math.max(low, Math.round(value))) : fallback);
const words = (value: unknown) => (Array.isArray(value) ? value.filter((item): item is string => typeof item === "string").slice(0, 200) : []);

/** Null when there is no story yet, or the save can't be read. */
export function readStory(text: string | null): StoryState | null {
  try {
    const raw = JSON.parse(text ?? "null") as Partial<StoryState> | null;
    if (!raw || typeof raw !== "object" || typeof raw.day !== "number") return null;
    const clean = newStory();
    const upgrades: Record<string, number> = {};
    for (const [id, level] of Object.entries(raw.upgrades ?? {})) if (typeof level === "number" && level > 0) upgrades[id] = Math.min(9, Math.trunc(level));
    const last = raw.last && typeof raw.last === "object" && typeof raw.last.day === "number" ? raw.last : null;
    return {
      day: num(raw.day, 1, 9999, 1),
      wallet: num(raw.wallet, 0, 1e8, 0),
      earned: num(raw.earned, 0, 1e9, 0),
      debt: num(raw.debt, 0, 1e6, clean.debt),
      due: num(raw.due, 1, 99999, clean.due),
      rep: num(raw.rep, 0, 1e5, 0),
      flags: words(raw.flags),
      seen: words(raw.seen),
      upgrades,
      workshop: typeof raw.workshop === "string" ? raw.workshop : "",
      fuel: num(raw.fuel, 0, 100, clean.fuel),
      body: num(raw.body, 0, 100, clean.body),
      last,
    };
  } catch {
    return null;
  }
}

/** Every line, for the recording script and the test. */
export const STORY_SPOKEN = SCENES.flatMap((scene) => scene.lines.map(({ who, text }) => ({ voice: CAST[who].voice, text })));
