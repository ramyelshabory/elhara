import { DRIVERS } from "./profile.ts";
import { NO_GAINS, type Gains } from "./vehicle-upgrades.ts";

export type LifeStep = { icon: string; title: string; story: string; price: number; drops: number; gain: Partial<Gains>; perk: string };
export type LifeState = Record<string, { step: number; drops: number }>;

const COST = [0, 600, 1600, 3500, 7000, 14000];
const DROPS = [0, 8, 25, 55, 100, 160];

type Tale = [icon: string, title: string, story: string, perk: string, gain: Partial<Gains>];
const TALES: Record<string, Tale[]> = {
  d1: [
    ["🏚️", "أوضة فوق السطوح", "كريم جه من البلد بشنطة هدوم وحلم: يبقى صاحب أسطول.", "", {}],
    ["🛏️", "شقة إيجار أوضتين", "بقى عنده باب يتقفل عليه، ومطبخ يعمل فيه الشاي.", "أجرة +٣٪", { fare: 0.03 }],
    ["👨‍👩‍👧", "جاب أهله من البلد", "أمه وأخته معاه، والأكل البيتي رجّع له صحته.", "بنزين أوفر ٦٪", { fuel: 0.06 }],
    ["🏠", "شقة تمليك في الحي", "أول مفتاح باسمه، والجيران بينادوه يا معلم كريم.", "أجرة +٥٪", { fare: 0.05 }],
    ["🔧", "ورشة باسمه", "ورشة على الشارع الرئيسي، والصنايعية بيتعلموا منه.", "خبطات أخف ١٥٪", { armor: 0.15 }],
    ["🏡", "فيلا وأسطول", "رجع البلد يزور أهله، والبلد كلها طلعت تستقبله.", "أجرة +٨٪ وسرعة +٣٪", { fare: 0.08, speed: 0.03 }],
  ],
  d2: [
    ["🛋️", "كنبة عند صاحبه", "ميدو بيحلم بالسباقات، ومعاه بس قلب جامد.", "", {}],
    ["🚪", "أوضة في الحارة", "علّق على الحيطة صورة أول عربية سباق.", "نيترو أطول ١٠٪", { nitro: 0.1 }],
    ["🏁", "كسب سباق الحارة", "الكاس اتحط في القهوة، والعيال بتتصور معاه.", "سرعة +٣٪", { speed: 0.03 }],
    ["🏠", "شقة وجراج تحتها", "الجراج أكبر من الشقة، وده عاجبه جداً.", "نيترو أطول ١٥٪", { nitro: 0.15 }],
    ["🎽", "عقد مع فريق سباقات", "اسمه على الفانلة، والمدرب بيقول عليه موهبة.", "سرعة +٤٪", { speed: 0.04 }],
    ["🏆", "بطل مصر وبيت أحلامه", "الكاس الكبير على الرف، وصاحبه القديم جاره.", "سرعة +٥٪ وبقشيش +٨٪", { speed: 0.05, tip: 0.08 }],
  ],
  d3: [
    ["📻", "بيت قديم وراديو", "عم عبده شال العيلة سنين، ولسه عنده حلم صغير.", "", {}],
    ["💊", "صلّح سقف البيت", "الشتا جه والبيت دافي، والراديو شغال على أم كلثوم.", "بقشيش +٥٪", { tip: 0.05 }],
    ["🎓", "خرّج بنته من الجامعة", "قعد في أول صف وعيط من الفرحة.", "بقشيش +٦٪", { tip: 0.06 }],
    ["☕", "فتح قهوة صغيرة", "الزباين القدام بقوا قاعدين عنده بالساعات.", "أجرة +٥٪", { fare: 0.05 }],
    ["🕋", "سافر الرحلة اللي بيتمناها", "رجع والحارة كلها منوّرة ومستنياه.", "بنزين أوفر ١٠٪", { fuel: 0.1 }],
    ["🌳", "بيت بجنينة للأحفاد", "كل جمعة العيلة كلها متجمعة تحت الشجرة.", "أجرة +٨٪ وبقشيش +٨٪", { fare: 0.08, tip: 0.08 }],
  ],
  d4: [
    ["🧵", "أوضة ومكنة خياطة", "ندى بتسوق الصبح وبتخيّط بالليل عشان عيالها.", "", {}],
    ["🎒", "مدرسة أحسن لعيالها", "الشنط جديدة، وأول شهادة كلها امتياز.", "بقشيش +٥٪", { tip: 0.05 }],
    ["🏢", "شقة منوّرة", "بلكونة فيها ريحان، وأوضة لكل طفل.", "أجرة +٤٪", { fare: 0.04 }],
    ["👗", "محل تفصيل", "يافطة باسمها، وتلات بنات شغالين معاها.", "أجرة +٥٪", { fare: 0.05 }],
    ["🚐", "خط توصيل للمدارس", "الأهالي مبيأمنوش غير لها على ولادهم.", "خبطات أخف ٢٠٪", { armor: 0.2 }],
    ["🌇", "بيت العيلة", "ابنها الكبير دخل هندسة، وهي بتضحك من قلبها.", "أجرة +٨٪ وبقشيش +٨٪", { fare: 0.08, tip: 0.08 }],
  ],
  d5: [
    ["📚", "سكن طالبات", "سارة بتدرس ميكانيكا وبتسوق تصرف على نفسها.", "", {}],
    ["🧰", "أول عدّة بتاعتها", "بقت بتصلّح لزمايلها، والموتور يسمع كلامها.", "سرعة +٢٪", { speed: 0.02 }],
    ["🎓", "شهادة هندسة", "مشروع التخرج موتور تربو من صنع إيديها.", "سرعة +٤٪", { speed: 0.04 }],
    ["🏠", "شقة ومعمل صغير", "أوضة للنوم وأوضتين للموتورات.", "نيترو أطول ٢٠٪", { nitro: 0.2 }],
    ["⚙️", "مركز تيونينج", "الشباب بييجوا من آخر الدنيا يظبطوا عندها.", "أجرة +٦٪", { fare: 0.06 }],
    ["🏎️", "ماركة باسم سارة", "أول موتور مصري عليه اسمها نازل السوق.", "سرعة +٦٪ وأجرة +٥٪", { speed: 0.06, fare: 0.05 }],
  ],
  d6: [
    ["🏘️", "أوضتها في بيت العيلة", "مريم نفسها تلف مصر كلها وتصوّرها.", "", {}],
    ["📱", "موبايل وقناة", "أول فيديو عن شوارع الحارة، والناس حبته.", "بقشيش +٥٪", { tip: 0.05 }],
    ["🎥", "مية ألف متابع", "الزباين بيركبوا مخصوص يتصوروا معاها.", "بقشيش +٨٪", { tip: 0.08 }],
    ["🌊", "شقة على البحر", "كل يوم الصبح شاي وموج إسكندرية.", "بنزين أوفر ٨٪", { fuel: 0.08 }],
    ["🗺️", "شركة رحلات", "بتلف الناس في مصر من أسوان لمطروح.", "أجرة +٦٪", { fare: 0.06 }],
    ["🌍", "برنامج على التليفزيون", "«مشوار مع مريم»، والبلد كلها مستنياه.", "أجرة +٨٪ وبقشيش +١٠٪", { fare: 0.08, tip: 0.1 }],
  ],
};

export const LIFE: Record<string, LifeStep[]> = Object.fromEntries(
  DRIVERS.map((driver) => [driver.id, TALES[driver.id]!.map(([icon, title, story, perk, gain], i) => ({ icon, title, story, perk, gain, price: COST[i]!, drops: DROPS[i]! }))]),
);

const whole = (value: unknown, most: number) => (typeof value === "number" && Number.isFinite(value) ? Math.min(most, Math.max(0, Math.trunc(value))) : 0);

export function readLife(text: string | null): LifeState {
  let raw: LifeState | null = null;
  try {
    raw = JSON.parse(text ?? "null") as LifeState | null;
  } catch {
    raw = null;
  }
  return Object.fromEntries(DRIVERS.map(({ id }) => [id, { step: whole(raw?.[id]?.step, LIFE[id]!.length - 1), drops: whole(raw?.[id]?.drops, 1e6) }]));
}

/** What stands between this driver and the next step. Null at the top. */
export function nextLife(state: LifeState, id: string, wallet: number) {
  const step = LIFE[id]![state[id]!.step + 1];
  if (!step) return null;
  const drops = Math.max(0, step.drops - state[id]!.drops);
  const money = Math.max(0, step.price - wallet);
  return { step, drops, money, ready: !drops && !money };
}

export function climb(state: LifeState, id: string, wallet: number) {
  const next = nextLife(state, id, wallet);
  if (!next?.ready) return null;
  return { life: { ...state, [id]: { ...state[id]!, step: state[id]!.step + 1 } }, wallet: wallet - next.step.price };
}

/** Everything this driver's life has added so far. */
export function lifeGains(state: LifeState, id: string): Gains {
  const sum = { ...NO_GAINS };
  for (const step of LIFE[id]!.slice(0, state[id]!.step + 1)) for (const [key, value] of Object.entries(step.gain)) sum[key as keyof Gains] += value;
  return sum;
}
