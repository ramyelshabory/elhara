/** What today is like in the city. The radio says it, and the prices follow. */
export type DayEvent = { id: string; icon: string; title: string; said: string; /** Fares on one road, or everywhere. */ fare?: number; road?: string; near?: boolean; tips?: number; gas?: number; tyres?: number; repairs?: number };

export const DAY_EVENTS: readonly DayEvent[] = [
  { id: "giza", icon: "🐫", title: "موسم سياحي في الهرم · أجرة شارع الهرم +٥٠٪", said: "خبر الموسم! السياح ماليين شارع الهرم، والأجرة هناك زايدة خمسين في المية النهاردة. اجري يا أسطى!", fare: 1.5, road: "haram" },
  { id: "tyres", icon: "⭕", title: "أزمة كاوتش · السعر +٤٠٪", said: "أزمة كاوتش في السوق يا جماعة! السعر زاد أربعين في المية، واللي عنده كاوتش في المخزن يبيع النهاردة.", tyres: 1.4 },
  { id: "gas", icon: "⛽", title: "البنزين أغلى النهارده · +٢٠٪", said: "البنزين النهاردة أغلى شوية، عشرين في المية زيادة. سوق بالراحة ووفّر يا كابتن!", gas: 1.2 },
  { id: "school", icon: "🎒", title: "أول يوم مدارس · المشاوير القريبة +٣٠٪", said: "أول يوم مدارس يا رجالة! المشاوير القريبة أجرتها زايدة تلاتين في المية النهاردة.", fare: 1.3, near: true },
  { id: "match", icon: "⚽", title: "ماتش القمة · البقشيش ×٢", said: "الليلة ماتش القمة! الكل عايز يلحق القهوة، والبقشيش النهاردة دبل.", tips: 2 },
  { id: "offer", icon: "🔧", title: "عرض الأسطى بلية · الصيانة بنص السعر", said: "عرض النهاردة عند الأسطى بلية: الصيانة بنص السعر. اللي عربيته تعبانة يلحق!", repairs: 0.5 },
];
export const EID: DayEvent = { id: "eid", icon: "🎉", title: "عيد سعيد · الأجرة +٥٠٪ والعيدية على الزبون", said: "كل سنة وانتم طيبين! النهاردة العيد، والأجرة زايدة خمسين في المية، والعيدية على الزبون.", fare: 1.5, tips: 1.5 };

/** Trips up to this long count as near ones. */
const NEAR = 130;
/** A day in the city turns at sunrise. */
export const DAWN = 6;
export const dawned = (before: number, now: number) => before !== now && (before <= now ? before < DAWN && now >= DAWN : before < DAWN || now >= DAWN);

/** Two days in three bring some news, and never the same twice running. On a feast there is only the feast. */
export function rollDay(last: string, feast: boolean, random: () => number = Math.random): DayEvent | null {
  if (feast) return EID;
  if (random() > 0.67) return null;
  const choice = DAY_EVENTS.filter((event) => event.id !== last);
  return choice[Math.floor(random() * choice.length)]!;
}

export function fareToday(event: DayEvent | null, trip: { road: string; meters: number }) {
  if (!event?.fare || (event.road && event.road !== trip.road) || (event.near && trip.meters > NEAR)) return 1;
  return event.fare;
}

export function priceToday<T extends { id: string; price: number; name: string }>(event: DayEvent | null, kind: string, deals: T[]): T[] {
  const factor = (deal: T) => (kind === "gas" ? (event?.gas ?? 1) : kind === "fix" ? (deal.id === "tyres" ? (event?.tyres ?? 1) : (event?.repairs ?? 1)) : 1);
  // Whoever pays with all he has keeps that deal: it is already his last pound.
  return deals.map((deal) => (deal.id === "rest" || factor(deal) === 1 ? deal : { ...deal, price: Math.max(1, Math.round(deal.price * factor(deal))) }));
}

/** The first days of the two feasts, by the calendar of the phone. */
export function isFeast(date = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { month: "numeric", day: "numeric" }).formatToParts(date);
    const read = (type: string) => parseInt(parts.find((part) => part.type === type)?.value ?? "", 10);
    const [month, day] = [read("month"), read("day")];
    return (month === 10 && day <= 3) || (month === 12 && day >= 10 && day <= 13);
  } catch {
    return false;
  }
}

/** Fog lies on the country road in the early morning, thickest at half past six. */
export function mistAt(hour: number, road: string) {
  if (road !== "country" && road !== "ezba") return 0;
  const far = Math.abs(hour - 6.5);
  return far >= 2.5 ? 0 : Math.min(1, (2.5 - far) / 1.2);
}
/** How much thicker the air gets. Xenon lamps cut through most of it. */
export const mistDensity = (mist: number, xenon: boolean) => 1 + mist * (xenon ? 1.1 : 3.4);

export const MIST_SAID = "شبورة على الطريق الزراعي يا رجالة! هدّي السرعة وولّع الكشافات.";
export const RAIN_SAID = "المطرة نزلت! الأسفلت بيزحلق، والزباين واقفة مستنياك.";
export const ECONOMY_SAID: readonly string[] = [...DAY_EVENTS, EID].map((event) => event.said).concat(MIST_SAID, RAIN_SAID);
