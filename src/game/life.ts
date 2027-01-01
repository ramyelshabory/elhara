import { DRIVERS } from "./profile.ts";
import { arabic } from "./service-menu.ts";
import { NO_GAINS, type Gains } from "./vehicle-upgrades.ts";

/** What the little film shows when the step is taken. */
export type FilmKind = "home" | "keys" | "gift" | "money" | "family" | "grad" | "feast" | "fleet" | "shop" | "garage" | "cup" | "stage" | "trip";
export type GoalKind = "clean" | "five" | "far" | "tip" | "stitch" | "guest" | "night" | "roads" | "earn";
type LifeGoal = { kind: GoalKind; amount: number; reward: number };
export type LifeStep = { icon: string; title: string; story: string; film: FilmKind; price: number; drops: number; goals: LifeGoal[]; gain: Partial<Gains>; perk: string };
/** `done` counts toward the goals of the next step, and `roads` are the streets worked on since the last one. */
type Life = { step: number; drops: number; done: Partial<Record<GoalKind, number>>; roads: string[] };
export type LifeState = Record<string, Life>;

const COST = [0, 200, 600, 1000, 1600, 2300, 3500, 4200, 5300, 7000, 10000, 14000];
const DROPS = [0, 3, 8, 15, 25, 38, 55, 70, 85, 100, 130, 160];

/** What each kind of goal asks for at step one, and how much more with every step. */
const SIZE: Record<GoalKind, [first: number, more: number]> = { clean: [2, 0.7], five: [2, 0.6], far: [1, 0.5], tip: [60, 80], stitch: [2, 0.8], guest: [1, 0.4], night: [1, 0.5], roads: [2, 0.35], earn: [600, 700] };
const some = (n: number, one: string, two: string, few: string) => (n === 1 ? one : n === 2 ? two : `${arabic(n)} ${n <= 10 ? few : one}`);
const ASK: Record<GoalKind, (n: number) => string> = {
  clean: (n) => `${some(n, "توصيلة", "توصيلتين", "توصيلات")} من غير خبطة`,
  five: (n) => `${some(n, "تقييم", "تقييمين", "تقييمات")} ٥ نجوم`,
  far: (n) => some(n, "مشوار بعيد", "مشوارين بعاد", "مشاوير بعيدة"),
  tip: (n) => `لمّ ${arabic(n)} ج بقشيش`,
  stitch: (n) => `${some(n, "غرزة", "غرزتين", "غرز")} تعجب الزبون`,
  guest: (n) => `وصّل ${some(n, "ضيف", "ضيفين", "ضيوف")} من بره مصر`,
  night: (n) => `${some(n, "توصيلة", "توصيلتين", "توصيلات")} بالليل`,
  roads: (n) => `اشتغل على ${some(n, "طريق", "طريقين مختلفين", "طرق مختلفة")}`,
  earn: (n) => `اكسب ${arabic(n)} ج من الشغل`,
};
export const goalText = (goal: LifeGoal) => ASK[goal.kind](goal.amount);

/** Everyone climbs in a way of their own. */
const TASTE: Record<string, readonly GoalKind[]> = {
  d1: ["clean", "far", "five", "roads", "night"],
  d2: ["stitch", "five", "far", "night", "clean"],
  d3: ["tip", "clean", "five", "far", "guest"],
  d4: ["five", "clean", "tip", "roads", "far"],
  d5: ["far", "stitch", "five", "night", "clean"],
  d6: ["guest", "tip", "roads", "five", "stitch"],
};

/** Two goals at first, and a third one from the fifth step. Other roads are still locked in the beginning. */
function goalsOf(id: string, step: number): LifeGoal[] {
  if (step === 0) return [];
  const taste = TASTE[id]!;
  const kinds = [taste[step % 5]!, taste[(step + 2) % 5]!].map((kind): GoalKind => (kind === "roads" && step < 4 ? (taste.includes("tip") ? "earn" : "tip") : kind));
  if (step > 4) kinds.push("earn");
  return kinds.map((kind) => {
    const [first, more] = SIZE[kind];
    const amount = first + more * (step - 1);
    return { kind, amount: first < 30 ? Math.round(amount) : Math.round(amount / 10) * 10, reward: 30 + step * 15 };
  });
}

type Tale = [icon: string, title: string, story: string, film: FilmKind, perk: string, gain: Partial<Gains>];
const TALES: Record<string, Tale[]> = {
  d1: [
    ["🏚️", "أوضة فوق السطوح", "كريم جه من البلد بشنطة هدوم وحلم: يبقى صاحب أسطول.", "home", "", {}],
    ["🛏️", "أول سرير باسمه", "اشترى سرير ومروحة، وأول ليلة نام فيها زي الملوك.", "gift", "بقشيش +٢٪", { tip: 0.02 }],
    ["🚪", "شقة إيجار أوضتين", "بقى عنده باب يتقفل عليه، ومطبخ يعمل فيه الشاي.", "keys", "أجرة +٣٪", { fare: 0.03 }],
    ["💸", "سدّد دين أبوه", "رجّع الفلوس لصاحبها، وأبوه ضحك في التليفون من قلبه.", "money", "بنزين أوفر ٣٪", { fuel: 0.03 }],
    ["👨‍👩‍👧", "جاب أهله من البلد", "أمه وأخته معاه، والأكل البيتي رجّع له صحته.", "family", "بنزين أوفر ٦٪", { fuel: 0.06 }],
    ["🎓", "دخّل أخته الجامعة", "وصّلها أول يوم بنفسه، ووقف يصوّرها على الباب.", "grad", "بقشيش +٣٪", { tip: 0.03 }],
    ["🏠", "شقة تمليك في الحي", "أول مفتاح باسمه، والجيران بينادوه يا معلم كريم.", "keys", "أجرة +٥٪", { fare: 0.05 }],
    ["💍", "فرح في الحارة", "اتجوز بنت الجيران، والزفة كلها سواقين أصحابه.", "feast", "بقشيش +٤٪", { tip: 0.04 }],
    ["🤝", "أول سواق شغال معاه", "ابن عمه نزل من البلد، واستلم أول مركبة من كريم.", "fleet", "أجرة +٢٪", { fare: 0.02 }],
    ["🔧", "ورشة باسمه", "ورشة على الشارع الرئيسي، والصنايعية بيتعلموا منه.", "shop", "خبطات أخف ١٥٪", { armor: 0.15 }],
    ["🚚", "عقد مع شركة كبيرة", "أسطوله بقى بيوصّل موظفين شركة بحالها.", "fleet", "أجرة +٣٪", { fare: 0.03 }],
    ["🏡", "فيلا وأسطول", "رجع البلد يزور أهله، والبلد كلها طلعت تستقبله.", "home", "أجرة +٨٪ وسرعة +٣٪", { fare: 0.08, speed: 0.03 }],
  ],
  d2: [
    ["🛋️", "كنبة عند صاحبه", "ميدو بيحلم بالسباقات، ومعاه بس قلب جامد.", "home", "", {}],
    ["🧤", "جوانتي سباق", "هدية من صاحبه، ومن يومها مبيسوقش من غيره.", "gift", "نيترو أطول ٥٪", { nitro: 0.05 }],
    ["🚪", "أوضة في الحارة", "علّق على الحيطة صورة أول عربية سباق.", "keys", "نيترو أطول ١٠٪", { nitro: 0.1 }],
    ["⏱️", "أسرع لفة في المنطقة", "الساعة وقفت على رقم محدش صدّقه.", "cup", "سرعة +١٪", { speed: 0.01 }],
    ["🏁", "كسب سباق الحارة", "الكاس اتحط في القهوة، والعيال بتتصور معاه.", "cup", "سرعة +٣٪", { speed: 0.03 }],
    ["👩‍👦", "أمه في المدرجات", "أول مرة تتفرج عليه، وصوتها غطّى على المواتير.", "family", "بقشيش +٣٪", { tip: 0.03 }],
    ["🏠", "شقة وجراج تحتها", "الجراج أكبر من الشقة، وده عاجبه جداً.", "keys", "نيترو أطول ١٥٪", { nitro: 0.15 }],
    ["🛠️", "بنى موتور بإيده", "شهر كامل شحم وسهر، ومن أول لفة مفتاح اشتغل.", "garage", "نيترو أطول ٨٪", { nitro: 0.08 }],
    ["🎙️", "ضيف في الإذاعة", "المذيع شلبي سأله عن السر، قاله: أمي والقهوة.", "stage", "بقشيش +٤٪", { tip: 0.04 }],
    ["🎽", "عقد مع فريق سباقات", "اسمه على الفانلة، والمدرب بيقول عليه موهبة.", "stage", "سرعة +٤٪", { speed: 0.04 }],
    ["✈️", "أول سباق بره مصر", "رفع العلم على المنصة، والحارة كلها سهرانة قدام الشاشة.", "trip", "سرعة +٢٪", { speed: 0.02 }],
    ["🏆", "بطل مصر وبيت أحلامه", "الكاس الكبير على الرف، وصاحبه القديم جاره.", "cup", "سرعة +٥٪ وبقشيش +٨٪", { speed: 0.05, tip: 0.08 }],
  ],
  d3: [
    ["🏚️", "بيت قديم وراديو", "عم عبده شال العيلة سنين، ولسه عنده حلم صغير.", "home", "", {}],
    ["📻", "الراديو رجع يغنّي", "غيّر الحجارة والسلك، وأم كلثوم رجعت تملا البيت.", "gift", "بقشيش +٢٪", { tip: 0.02 }],
    ["🧱", "صلّح سقف البيت", "الشتا جه والبيت دافي، والراديو شغال على أم كلثوم.", "home", "بقشيش +٥٪", { tip: 0.05 }],
    ["👓", "نضارة جديدة", "بقى يقرا اليفط من أول الشارع، ويقراها للزباين كمان.", "gift", "خبطات أخف ٥٪", { armor: 0.05 }],
    ["🎓", "خرّج بنته من الجامعة", "قعد في أول صف وعيط من الفرحة.", "grad", "بقشيش +٦٪", { tip: 0.06 }],
    ["👰", "جوّز بنته", "وصّلها للقاعة بنفسه، وساق أبطأ مشوار في حياته.", "feast", "بقشيش +٣٪", { tip: 0.03 }],
    ["☕", "فتح قهوة صغيرة", "الزباين القدام بقوا قاعدين عنده بالساعات.", "shop", "أجرة +٥٪", { fare: 0.05 }],
    ["🎲", "بطل الطاولة", "القهوة عملت دوري، وعم عبده خد المركز الأول.", "cup", "بقشيش +٣٪", { tip: 0.03 }],
    ["👶", "أول حفيد", "سمّوه عبده الصغير، ومبينامش غير على صوت الموتور.", "family", "أجرة +٢٪", { fare: 0.02 }],
    ["🕋", "سافر الرحلة اللي بيتمناها", "رجع والحارة كلها منوّرة ومستنياه.", "trip", "بنزين أوفر ١٠٪", { fuel: 0.1 }],
    ["🏖️", "المصيف بالعيلة كلها", "أربعتاشر واحد وبطيختين في مركبة واحدة.", "trip", "بنزين أوفر ٤٪", { fuel: 0.04 }],
    ["🌳", "بيت بجنينة للأحفاد", "كل جمعة العيلة كلها متجمعة تحت الشجرة.", "home", "أجرة +٨٪ وبقشيش +٨٪", { fare: 0.08, tip: 0.08 }],
  ],
  d4: [
    ["🧵", "أوضة ومكنة خياطة", "ندى بتسوق الصبح وبتخيّط بالليل عشان عيالها.", "home", "", {}],
    ["💵", "قبضت الجمعية", "أول فلوس كبيرة في إيدها، وجابت للعيال جزم العيد.", "money", "بقشيش +٢٪", { tip: 0.02 }],
    ["🎒", "مدرسة أحسن لعيالها", "الشنط جديدة، وأول شهادة كلها امتياز.", "grad", "بقشيش +٥٪", { tip: 0.05 }],
    ["🪡", "مكنة خياطة كهربا", "بتخلّص الفستان في ليلة، والجارات واقفين طابور.", "gift", "أجرة +٢٪", { fare: 0.02 }],
    ["🏢", "شقة منوّرة", "بلكونة فيها ريحان، وأوضة لكل طفل.", "keys", "أجرة +٤٪", { fare: 0.04 }],
    ["🎂", "عيد ميلاد في البلكونة", "تورتة وبلالين، والعيال قالوا: أحلى ماما في الدنيا.", "feast", "بقشيش +٣٪", { tip: 0.03 }],
    ["👗", "محل تفصيل", "يافطة باسمها، وتلات بنات شغالين معاها.", "shop", "أجرة +٥٪", { fare: 0.05 }],
    ["🏅", "الأم المثالية في الحي", "الحي كله وقف يسقّف، وهي بتدوّر على عيالها بعينيها.", "stage", "بقشيش +٤٪", { tip: 0.04 }],
    ["👭", "علّمت البنات السواقة", "خمس بنات خدوا الرخصة على إيديها من أول مرة.", "fleet", "خبطات أخف ٥٪", { armor: 0.05 }],
    ["🚐", "خط توصيل للمدارس", "الأهالي مبيأمنوش غير لها على ولادهم.", "fleet", "خبطات أخف ٢٠٪", { armor: 0.2 }],
    ["🧳", "أول مصيف", "أول إجازة من سنين، والبحر شاف ضحكة جديدة.", "trip", "بنزين أوفر ٤٪", { fuel: 0.04 }],
    ["🌇", "بيت العيلة", "ابنها الكبير دخل هندسة، وهي بتضحك من قلبها.", "family", "أجرة +٨٪ وبقشيش +٨٪", { fare: 0.08, tip: 0.08 }],
  ],
  d5: [
    ["📚", "سكن طالبات", "سارة بتدرس ميكانيكا وبتسوق تصرف على نفسها.", "home", "", {}],
    ["🔦", "صلّحت موتور الجيران", "اشتغل من أول محاولة، والشارع كله بقى يسأل عليها.", "garage", "سرعة +١٪", { speed: 0.01 }],
    ["🧰", "أول عدّة بتاعتها", "بقت بتصلّح لزمايلها، والموتور يسمع كلامها.", "gift", "سرعة +٢٪", { speed: 0.02 }],
    ["🥇", "الأولى على الدفعة", "الدكتور قال: البنت دي هتسمعوا عنها.", "stage", "بقشيش +٣٪", { tip: 0.03 }],
    ["🎓", "شهادة هندسة", "مشروع التخرج موتور تربو من صنع إيديها.", "grad", "سرعة +٤٪", { speed: 0.04 }],
    ["📐", "براءة اختراع", "بخّاخ نيترو جديد، واسمها مكتوب على الورق الرسمي.", "money", "نيترو أطول ٨٪", { nitro: 0.08 }],
    ["🏠", "شقة ومعمل صغير", "أوضة للنوم وأوضتين للموتورات.", "keys", "نيترو أطول ٢٠٪", { nitro: 0.2 }],
    ["🏁", "موتورها كسب السباق", "العربية عدّت الخط الأول، وسارة بتنط في الجراج.", "cup", "سرعة +٢٪", { speed: 0.02 }],
    ["👩‍🔧", "فريق كله بنات", "أربع مهندسات، وموتور واحد مبيستحملش زعلهم.", "family", "أجرة +٢٪", { fare: 0.02 }],
    ["⚙️", "مركز تيونينج", "الشباب بييجوا من آخر الدنيا يظبطوا عندها.", "shop", "أجرة +٦٪", { fare: 0.06 }],
    ["✈️", "معرض بره مصر", "الأجانب واقفين قدام الموتور المصري مبهورين.", "trip", "أجرة +٣٪", { fare: 0.03 }],
    ["🏎️", "ماركة باسم سارة", "أول موتور مصري عليه اسمها نازل السوق.", "garage", "سرعة +٦٪ وأجرة +٥٪", { speed: 0.06, fare: 0.05 }],
  ],
  d6: [
    ["🏘️", "أوضتها في بيت العيلة", "مريم نفسها تلف مصر كلها وتصوّرها.", "home", "", {}],
    ["📷", "كاميرا مستعملة", "عدستها مخدوشة، بس أول صورة طلعت تحفة.", "gift", "بقشيش +٢٪", { tip: 0.02 }],
    ["📱", "موبايل وقناة", "أول فيديو عن شوارع الحارة، والناس حبته.", "stage", "بقشيش +٥٪", { tip: 0.05 }],
    ["🤳", "أول مية متابع", "أمها عاملة حسابين عشان تزوّد العدد.", "family", "بقشيش +٢٪", { tip: 0.02 }],
    ["🎥", "مية ألف متابع", "الزباين بيركبوا مخصوص يتصوروا معاها.", "cup", "بقشيش +٨٪", { tip: 0.08 }],
    ["🎒", "أول رحلة لأسوان", "صوّرت الشروق على النيل، ونسيت تاكل من الفرحة.", "trip", "بنزين أوفر ٣٪", { fuel: 0.03 }],
    ["🌊", "شقة على البحر", "كل يوم الصبح شاي وموج إسكندرية.", "keys", "بنزين أوفر ٨٪", { fuel: 0.08 }],
    ["📖", "كتاب عن شوارع مصر", "حفلة توقيع، والطابور واصل لآخر الشارع.", "stage", "أجرة +٢٪", { fare: 0.02 }],
    ["🚌", "أول فوج سياحي", "عشرين سائح، وكلهم عايزين يتعلموا كلمة يا أسطى.", "fleet", "بقشيش +٤٪", { tip: 0.04 }],
    ["🗺️", "شركة رحلات", "بتلف الناس في مصر من أسوان لمطروح.", "shop", "أجرة +٦٪", { fare: 0.06 }],
    ["🎬", "فيلمها خد جايزة", "سبع دقايق عن سواق توكتوك، والقاعة وقفت تسقّف.", "cup", "أجرة +٢٪", { fare: 0.02 }],
    ["🌍", "برنامج على التليفزيون", "«مشوار مع مريم»، والبلد كلها مستنياه.", "stage", "أجرة +٨٪ وبقشيش +١٠٪", { fare: 0.08, tip: 0.1 }],
  ],
};

export const LIFE: Record<string, LifeStep[]> = Object.fromEntries(
  DRIVERS.map((driver) => [driver.id, TALES[driver.id]!.map(([icon, title, story, film, perk, gain], i) => ({ icon, title, story, film, perk, gain, goals: goalsOf(driver.id, i), price: COST[i]!, drops: DROPS[i]! }))]),
);

const whole = (value: unknown, most: number) => (typeof value === "number" && Number.isFinite(value) ? Math.min(most, Math.max(0, Math.trunc(value))) : 0);

/** Where each of the six first steps is among the twelve. */
const MOVED = [0, 2, 4, 6, 9, 11];

/** The save, or the one from before the journey had twelve steps. */
export function readLife(text: string | null, before: string | null = null): LifeState {
  const read = (from: string | null) => {
    try {
      return JSON.parse(from ?? "null") as Record<string, Partial<Life>> | null;
    } catch {
      return null;
    }
  };
  const now = read(text);
  const old = now ? null : read(before);
  return Object.fromEntries(
    DRIVERS.map(({ id }) => {
      const raw = now?.[id] ?? old?.[id];
      const step = old ? MOVED[whole(raw?.step, 5)]! : whole(raw?.step, LIFE[id]!.length - 1);
      const done = Object.fromEntries((Object.keys(SIZE) as GoalKind[]).flatMap((kind) => (raw?.done?.[kind] ? [[kind, whole(raw.done[kind], 1e6)]] : [])));
      const roads = Array.isArray(raw?.roads) ? raw.roads.filter((road) => typeof road === "string").slice(0, 20) : [];
      return [id, { step, drops: whole(raw?.drops, 1e6), done, roads }];
    }),
  );
}

/** What stands between this driver and the next step. Null at the top. */
export function nextLife(state: LifeState, id: string, wallet: number) {
  const mine = state[id]!;
  const step = LIFE[id]![mine.step + 1];
  if (!step) return null;
  const drops = Math.max(0, step.drops - mine.drops);
  const money = Math.max(0, step.price - wallet);
  const goals = step.goals.map((goal) => ({ ...goal, now: Math.min(goal.amount, mine.done[goal.kind] ?? 0) }));
  const open = goals.filter((goal) => goal.now < goal.amount).length;
  return { step, drops, money, goals, open, ready: !drops && !money && !open };
}

/** Counts something toward the next step, and returns the goal at the moment it is reached. */
export function countLife(state: LifeState, id: string, kind: GoalKind, by: number | string = 1): LifeGoal | null {
  const mine = state[id]!;
  const goal = LIFE[id]![mine.step + 1]?.goals.find((one) => one.kind === kind);
  if (!goal) return null;
  const was = mine.done[kind] ?? 0;
  if (typeof by === "string") {
    if (!mine.roads.includes(by)) mine.roads.push(by);
    mine.done[kind] = mine.roads.length;
  } else mine.done[kind] = was + Math.max(0, Math.round(by));
  return was < goal.amount && mine.done[kind]! >= goal.amount ? goal : null;
}

export function climb(state: LifeState, id: string, wallet: number) {
  const next = nextLife(state, id, wallet);
  if (!next?.ready) return null;
  return { life: { ...state, [id]: { ...state[id]!, step: state[id]!.step + 1, done: {}, roads: [] } }, wallet: wallet - next.step.price };
}

/** Everything this driver's life has added so far. */
export function lifeGains(state: LifeState, id: string): Gains {
  const sum = { ...NO_GAINS };
  for (const step of LIFE[id]!.slice(0, state[id]!.step + 1)) for (const [key, value] of Object.entries(step.gain)) sum[key as keyof Gains] += value;
  return sum;
}
