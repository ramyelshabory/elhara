import { riderFrom, riderVoice } from "./rider-lines.ts";
import type { Offer, Perk } from "./fare-rules.ts";

type Around = {
  /** Where people who live here go. */
  local: readonly string[];
  /** What a visitor comes to this road for. */
  sights: readonly string[];
  /** Where an important customer has business. */
  vip: readonly string[];
};

/** Every road sends its customers to places on it or next to it. */
export const AROUND: Record<string, Around> = {
  hara: { local: ["القهوة", "البقالة", "الصيدلية", "الجامع", "المدرسة", "الورشة", "السوق", "السنترال", "العيادة", "الفرن"], sights: ["الحسين", "خان الخليلي", "شارع المعز", "الفندق"], vip: ["الفندق", "المحكمة", "الشركة"] },
  corniche: { local: ["الكورنيش", "الكافتيريا", "نادي الصيد", "حلقة السمك", "الشاطئ", "المينا", "الكافيه", "المدرسة", "العيادة"], sights: ["الشاطئ", "الممشى", "مطعم السمك", "الفندق"], vip: ["فندق البحر", "المينا", "قاعة المؤتمرات"] },
  alleys: { local: ["الفرن", "القهوة", "السلالم", "الجامع", "المشتل", "السوق", "الورشة", "المدرسة", "البقالة"], sights: ["البيت القديم", "سوق الفخار", "القهوة البلدي", "الفندق"], vip: ["دوار العمدة", "الفندق", "الشركة"] },
  ninety: { local: ["الجامعة الأمريكية", "البنوك", "المول", "المستشفى الجوي", "النافورة", "النادي", "الكمباوند", "النرجس", "اللوتس"], sights: ["المول", "النافورة", "الفندق", "شارع المطاعم"], vip: ["الفندق", "المطار", "البنك", "القنصلية"] },
  mehwar: { local: ["المونوريل", "الهايبر", "الكمباوند", "المول", "النادي", "جهينة", "الحي المتميز", "الجامعة", "المستشفى"], sights: ["المول", "الفندق", "المتحف الكبير", "القرية الذكية"], vip: ["القرية الذكية", "الفندق", "الشركة"] },
  road9: { local: ["محطة المعادي", "الثكنات", "المكتبة", "الكافيهات", "المخبز", "المدرسة", "الجنينة", "دجلة", "النادي"], sights: ["كورنيش المعادي", "الكافيهات", "محل الأنتيكات", "الفندق"], vip: ["السفارة", "الفندق", "الشركة"] },
  shubra: { local: ["الموقف", "محطة المترو", "السوق", "المصنع", "قطع الغيار", "عرابي", "المدرسة", "المستشفى", "القناطر"], sights: ["القناطر الخيرية", "قصر محمد علي", "محل الكشري", "الفندق"], vip: ["المصنع", "الغرفة التجارية", "الفندق"] },
  "alex-corniche": { local: ["بحري", "محطة الرمل", "الشاطبي", "الإبراهيمية", "ستانلي", "سيدي جابر", "سان ستيفانو", "المنتزه", "كامب شيزار", "جليم"], sights: ["قلعة قايتباي", "مكتبة الإسكندرية", "قصر المنتزه", "كوبري ستانلي", "المسرح الروماني"], vip: ["سان ستيفانو", "مينا إسكندرية", "فندق فلسطين"] },
  haram: { local: ["الجيزة", "المساحة", "نصر الدين", "الطالبية", "المريوطية", "العريش", "فيصل", "المدرسة", "المستشفى"], sights: ["المتحف الكبير", "أبو الهول", "نزلة السمان", "الفندق"], vip: ["فندق الأهرامات", "المتحف الكبير", "الشركة"] },
  nile: { local: ["المعدّية", "الكورنيش", "الجزيرة", "البرج", "النادي", "الأوبرا", "المرسى", "الزمالك", "المنيل"], sights: ["برج القاهرة", "الأوبرا", "مرسى المراكب", "فندق النيل"], vip: ["فندق النيل", "التليفزيون", "السفارة"] },
  sea: { local: ["الشاطئ", "الشاليهات", "الفنار", "المرسى", "حلقة السمك", "الكافتيريا", "الممشى", "البوابة", "السوبر ماركت"], sights: ["الفنار", "الشاطئ", "مركز الغطس", "الشاليه"], vip: ["نادي اليخوت", "الفندق", "الشاليه الكبير"] },
  ring: { local: ["نزلة المعادي", "نزلة التجمع", "نزلة الشيخ زايد", "الموقف", "محطة البنزين", "نزلة شبرا", "كوبري النيل", "السوق", "المصنع"], sights: ["المتحف الكبير", "الأهرامات", "كوبري النيل", "المطار"], vip: ["المطار", "التجمع الخامس", "الشيخ زايد"] },
  downtown: { local: ["باب اللوق", "ميدان الفلكي", "طلعت حرب", "الأوبرا", "العتبة", "سور الكتب", "الموسكي", "محطة رمسيس", "السينما"], sights: ["المتحف المصري", "قصر عابدين", "خان الخليلي", "قهوة ريش"], vip: ["البورصة", "الفندق", "دار القضاء"] },
  azhar: { local: ["العتبة", "الموسكي", "الدراسة", "الأزهر", "الحسين", "الغورية", "الباطنية", "الدرب الأحمر", "المستشفى"], sights: ["خان الخليلي", "جامع الأزهر", "شارع المعز", "وكالة الغوري"], vip: ["مشيخة الأزهر", "بيت الهراوي", "قصر الغوري"] },
  salah: { local: ["القلعة", "الدراسة", "العباسية", "الاستاد", "مدينة نصر", "رابعة", "الجامعة", "المستشفى", "أرض المعارض"], sights: ["قلعة صلاح الدين", "جامع محمد علي", "حديقة الأزهر", "بانوراما أكتوبر"], vip: ["أرض المعارض", "المطار", "الفندق الكبير"] },
  airport: { local: ["صالة السفر", "مبنى الركاب", "الباركينج", "الترانزيت", "الشحن", "فندق المطار", "الجمارك"], sights: ["صالة السفر", "فندق المطار", "السوق الحرة", "الترانزيت"], vip: ["صالة كبار الزوار", "فندق المطار", "الطيران الخاص"] },
  ezba: { local: ["العزبة", "الساقية", "الكوبري الخشب", "المدرسة", "الجامع", "بيت العمدة", "المشتل", "الغيط", "المعدّية"], sights: ["الترعة", "الساقية القديمة", "بيت الفلاح", "المشتل"], vip: ["دوار العمدة", "المزرعة", "المشتل"] },
  desert: { local: ["الرست هاوس", "البوابة", "مدينة السادات", "وادي النطرون", "المزرعة", "الاستراحة", "العامرية", "المصنع", "الموقف"], sights: ["أديرة وادي النطرون", "الرست هاوس", "مزرعة الزيتون", "طواحين الهوا"], vip: ["القرية الذكية", "المصنع", "المزرعة"] },
  country: { local: ["الموقف", "قهوة الطريق", "الكوبري", "العزبة", "الوحدة الصحية", "المدرسة", "السوق", "الغيط", "الجمعية الزراعية"], sights: ["سوق الفاكهة", "مزرعة الورد", "بيت الفلاح", "الترعة"], vip: ["دوار العمدة", "مصنع العصير", "المزرعة"] },
};
const aroundOf = (track: string) => AROUND[track] ?? AROUND.hara!;

/** Roads where nobody talks about Cairo as the place they are in. */
export const inCairo = (track: string) => !["corniche", "alex-corniche", "sea", "country", "alleys", "ezba", "desert"].includes(track);

const PROMISE: Record<Perk, string> = { clean: "من غير خبطات", hurry: "مستعجل والأجرة دبل", drift: "كل انجراف بخمسة جنيه", quiet: "من غير زمارة", none: "" };
const FROM = { foreign: ["سائح", "سائحة"], gulf: ["ضيف من الخليج", "ضيفة من الخليج"], sudan: ["ضيف من السودان", "ضيفة من السودان"], yemen: ["ضيف من اليمن", "ضيفة من اليمن"], somalia: ["ضيف من الصومال", "ضيفة من الصومال"] } as const;

/** What the customer asks for, with the place first. */
function askFor(offer: Offer, dest: string) {
  const woman = riderVoice(offer.name) === "woman";
  const from = riderFrom(offer.name);
  const promise = offer.perk === "hurry" && woman ? "مستعجلة والأجرة دبل" : PROMISE[offer.perk];
  const going = from === "egypt" ? (promise ? `على ${dest}` : woman ? `على ${dest} لو سمحت` : `وديني ${dest} يا معلم`) : `${FROM[from][woman ? 1 : 0]} ${woman ? "رايحة" : "رايح"} ${dest}`;
  return promise ? `${going} · ${promise}` : going;
}

/** Gives every rider somewhere to go on this road. Goods keep their own addresses. */
export function placeOffers(offers: Offer[], track: string, seed: number): Offer[] {
  const { local, sights } = aroundOf(track);
  const turn = Math.abs(Math.trunc(seed));
  let guests = 0;
  return offers.map((offer, index) => {
    if (offer.haul) return offer;
    const dest = riderFrom(offer.name) === "egypt" ? local[(turn * 3 + index) % local.length]! : sights[(turn + guests++) % sights.length]!;
    return { ...offer, dest, ask: askFor(offer, dest) };
  });
}

/** A regular from abroad goes sightseeing where he is. */
export const sightOn = (track: string, seed: number) => {
  const { sights } = aroundOf(track);
  return sights[Math.abs(Math.trunc(seed)) % sights.length]!;
};

export function vipTrip(track: string, seed: number) {
  const { vip } = aroundOf(track);
  const dest = vip[Math.abs(Math.trunc(seed)) % vip.length]!;
  return { dest, ask: `على ${dest} · أجرة مضاعفة` };
}
