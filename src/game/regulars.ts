import type { Offer } from "./fare-rules.ts";

/** Five people who live on these streets. They remember how the last ride went. */
type Mood = "good" | "fresh" | "bad";
type Regular = { id: string; name: string; dest: string; color: number; voice: "man" | "woman"; perk: Offer["perk"]; icon: string; /** What he asks for when he trusts the driver. */ special: string; lines: Record<Mood, string> };

export const REGULARS: readonly Regular[] = [
  { id: "abdo", name: "الأسطى عبده", dest: "الورشة", color: 0xd9822b, voice: "man", perk: "hurry", icon: "🔧", special: "قطعة غيار مستعجلة للورشة", lines: { good: "حبيبي يا أسطى! مفيش غيرك يوصلني.", fresh: "إزيك يا أسطى؟ أنا الأسطى عبده بتاع الورشة.", bad: "إنت تاني؟ المرة اللي فاتت ضهري اتكسر!" } },
  { id: "sara", name: "دكتورة سارة", dest: "المستشفى", color: 0x1fa5a0, voice: "woman", perk: "clean", icon: "🩺", special: "حالة طوارئ في المستشفى", lines: { good: "كويس إني لقيتك! إنت أحسن سواق في المنطقة.", fresh: "صباح الخير، أنا دكتورة سارة، على المستشفى من فضلك.", bad: "بالراحة المرة دي لو سمحت، أنا دكتورة مش مريضة!" } },
  { id: "hagg", name: "الحاج محمود", dest: "القهوة", color: 0x6b4f9a, voice: "man", perk: "quiet", icon: "📿", special: "عزومة كبيرة والحاج مستعجل", lines: { good: "أهلاً بابني! تعالى نشرب شاي بعد المشوار.", fresh: "على القهوة يا ابني، أنا الحاج محمود.", bad: "يا ابني أنا راجل كبير، بلاش الطيران ده!" } },
  { id: "mona", name: "أبلة منى", dest: "المدرسة", color: 0xe0497a, voice: "woman", perk: "clean", icon: "📚", special: "رحلة المدرسة وعايزة سواق مضمون", lines: { good: "عشرة على عشرة يا أسطى! زي كل مرة.", fresh: "أنا أبلة منى، على المدرسة قبل الجرس.", bad: "المرة اللي فاتت خدت صفر في السواقة!" } },
  { id: "john", name: "مستر جون", dest: "الأهرامات", color: 0x2f7fd0, voice: "man", perk: "none", icon: "📷", special: "جولة تصوير كاملة مع السائح جون", lines: { good: "My friend! You are the best driver in Egypt!", fresh: "Hello! I am John. Take me around, please.", bad: "Oh no, you again? Please, slowly this time!" } },
];
export type RegularId = string;
export type Bonds = Record<RegularId, number>;

const LOW = -3;
const HIGH = 5;
/** A friend this close has a special order now and then. */
export const TRUST = 3;
export const SPECIAL_FARE = 1.6;

export const regularOf = (name: string) => REGULARS.find((person) => person.name === name);
export const moodOf = (bond: number): Mood => (bond < 0 ? "bad" : bond >= 2 ? "good" : "fresh");
export const greeting = (person: Regular, bond: number) => person.lines[moodOf(bond)];

export function readBonds(text: string | null): Bonds {
  const clean: Bonds = Object.fromEntries(REGULARS.map((person) => [person.id, 0]));
  try {
    const raw = JSON.parse(text ?? "null") as Record<string, unknown> | null;
    for (const person of REGULARS) {
      const value = raw?.[person.id];
      if (typeof value === "number" && Number.isFinite(value)) clean[person.id] = Math.max(LOW, Math.min(HIGH, Math.round(value)));
    }
  } catch {
    /* strangers again */
  }
  return clean;
}

/** A good ride brings them closer, and a bad one is not forgotten. */
export function afterRide(bonds: Bonds, id: RegularId, stars: number): Bonds {
  const step = stars >= 5 ? 1 : stars === 4 ? 0 : stars === 3 ? -1 : -2;
  return { ...bonds, [id]: Math.max(LOW, Math.min(HIGH, (bonds[id] ?? 0) + step)) };
}

/** One of them stands among the customers on most rounds. A woman rider only sits behind a woman on a scooter, and a man behind a man. */
export function sendRegular(offers: Offer[], bonds: Bonds, turn: number, woman?: boolean, sight = ""): Offer[] {
  if (turn % 3 === 2) return offers;
  const who = REGULARS.filter((person) => woman === undefined || (person.voice === "woman") === woman);
  const person = who[turn % who.length];
  const at = (turn * 7 + 1) % offers.length;
  const offer = offers[at];
  if (!person || !offer) return offers;
  // He came to see the country, so he goes to whatever this road is known for.
  const dest = (person.id === "john" && sight) || person.dest;
  const special = (bonds[person.id] ?? 0) >= TRUST && turn % 2 === 0;
  const out = offers.slice();
  out[at] = { ...offer, name: person.name, dest, color: person.color, perk: person.perk, party: 1, ask: special ? `⭐ طلب خاص: ${person.special}` : `${person.icon} ${person.name} رايح ${dest}`.replace("رايح", person.voice === "woman" ? "رايحة" : "رايح"), special };
  return out;
}

export const REGULAR_SPOKEN = REGULARS.flatMap((person) => Object.values(person.lines).map((text) => ({ voice: person.voice, text, from: person.id === "john" ? "foreign" : "egypt" })));
