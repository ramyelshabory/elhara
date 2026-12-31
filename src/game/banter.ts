import { gendered } from "./dialogue.ts";
import { riderFrom, type Origin, type RiderVoice } from "./rider-lines.ts";

export type TalkTime = "board" | "late" | "ride" | "scare" | "thrill" | "drop" | "dropLate";
/** The rider says something and the driver answers. {d:..|..} and {r:..|..} are for a man or a woman driving or riding. */
type Pair = { when: TalkTime; rider: string; driver: string };

/** Visitors speak English, and the driver answers in his own English. */
const FOREIGN: Pair[] = [
  { when: "board", rider: "Hello my friend! To the Pyramids, please!", driver: "Welcome to Egypt, my friend! Let's go!" },
  { when: "board", rider: "Is this a taxi or a roller coaster?", driver: "Both, my friend! And only one ticket!" },
  { when: "late", rider: "I waited so long, I got a sunburn!", driver: "No problem! Free tan, from Egypt with love!" },
  { when: "ride", rider: "Is the traffic always like this?", driver: "No, no! Today it is very quiet!" },
  { when: "ride", rider: "Why is everybody honking?", driver: "This is not noise, this is our music!" },
  { when: "ride", rider: "What does five minutes mean in Egypt?", driver: "Maybe five, maybe fifty. Drink tea and relax!" },
  { when: "scare", rider: "Whoa! Slow down, please!", driver: "Don't worry! I have a license, somewhere!" },
  { when: "thrill", rider: "That was amazing! Do it again!", driver: "Hold on tight! Number one driver in Egypt!" },
  { when: "drop", rider: "Best ride of my life! Thank you!", driver: "Thank you! Give me five stars, and one falafel!" },
  { when: "dropLate", rider: "My hair was straight when I got in!", driver: "Now you look like a movie star!" },
];

/** Guests from the Gulf speak their own Arabic, and the driver answers in Egyptian. */
const GULF: Pair[] = [
  { when: "board", rider: "هلا بالغالي! ودّنا الأهرامات لو سمحت!", driver: "يا أهلاً يا {r:باشا|هانم}! الأهرامات مستنياك من سبع تلاف سنة!" },
  { when: "board", rider: "يا زين مصر وأهلها! امش بنا!", driver: "مصر نوّرت بيك! اربط الحزام وسيب الباقي عليا!" },
  { when: "late", rider: "وينك؟ ذبحنا الحر!", driver: "معلش يا {r:باشا|هانم}، كنت بلمّع العربية عشانك!" },
  { when: "ride", rider: "شلون تسوقون في هالزحمة؟", driver: "بالبركة يا {r:باشا|هانم}، وبالكلاكس!" },
  { when: "ride", rider: "وش هالكشري اللي الكل يمدحه؟", driver: "ده رز ومكرونة وعدس متخانقين في طبق واحد!" },
  { when: "ride", rider: "كم باقي ونوصل؟", driver: "خمس دقايق مصري، يعني نص ساعة سويسري!" },
  { when: "scare", rider: "هدّ شوي! قلبي طاح في رجلي!", driver: "{r:متقلقش|متقلقيش}، هنجيبه وإحنا راجعين!" },
  { when: "thrill", rider: "كفو عليك! سواقتك ولا أروع!", driver: "ده أنا لسه بسخّن يا {r:باشا|هانم}!" },
  { when: "drop", rider: "ما قصّرت، عساك على القوة!", driver: "مصر كلها تحت أمرك يا {r:باشا|هانم}!" },
  { when: "dropLate", rider: "وصلنا؟ أحسبنا رحنا ليبيا ورجعنا!", driver: "دي جولة سياحية هدية من المحل!" },
];

/** Small talk on the way with everybody else. */
const EGYPT: Pair[] = [
  { when: "ride", rider: "هو العداد ده شغال ولا ديكور؟", driver: "شغال يا {r:باشا|هانم}، بس خجول شوية!" },
  { when: "ride", rider: "إنت معاك رخصة يا أسطى؟", driver: "معايا رخصة، بس ناقص أعرف مكانها!" },
  { when: "ride", rider: "هو إحنا رايحين ولا راجعين؟", driver: "على حسب، {r:دافع|دافعة} رايح بس ولا رايح جاي؟" },
  { when: "ride", rider: "العربية دي بتطلع صوت غريب!", driver: "ده مش صوت غريب، دي بتغني من الفرحة!" },
  { when: "ride", rider: "{d:شايف|شايفة} المطب اللي قدامك ده؟", driver: "ده صاحبي، وبسلّم عليه كل يوم!" },
  { when: "ride", rider: "بسرعة يا أسطى، ورايا فرح!", driver: "{r:متقلقش|متقلقيش}، العريس لسه بيدوّر على الشراب!" },
  { when: "ride", rider: "بكام المشوار للحبايب؟", driver: "للحبايب زي الغرب، بس بابتسامة!" },
  { when: "ride", rider: "هي الدنيا حر ولا أنا بس؟", driver: "ده تكييف طبيعي، بس على الوضع الساخن!" },
  { when: "ride", rider: "ممكن توطّي الراديو شوية؟", driver: "الراديو مقفول، ده جاري بيتخانق!" },
  { when: "ride", rider: "{d:إنت باصص|إنتي باصة} على الطريق ولا عليا؟", driver: "أنا ببص على الطريق، والطريق بيبص عليا!" },
  { when: "ride", rider: "هنوصل النهارده ولا أكلّم أهلي؟", driver: "كلّمهم، وقولهم يحطوا الغدا كمان!" },
  { when: "ride", rider: "إيه الريحة الحلوة دي؟", driver: "ده ساندوتش طعمية، وممنوع اللمس!" },
];

export const BANTER: Record<Origin, Pair[]> = { foreign: FOREIGN, gulf: GULF, egypt: EGYPT };

/** The next exchange that was not heard on this trip. The turn moves on, so trips do not repeat each other. */
export function pickBanter(name: string, when: TalkTime, turn: number, heard: ReadonlySet<string>, driver: RiderVoice, rider: RiderVoice) {
  const fresh = BANTER[riderFrom(name)].filter((pair) => pair.when === when && !heard.has(pair.rider));
  const pair = fresh[Math.abs(Math.trunc(turn)) % Math.max(1, fresh.length)];
  if (!pair) return null;
  return { key: pair.rider, rider: gendered(pair.rider, driver, rider), driver: gendered(pair.driver, driver, rider) };
}

/** Long enough to read, and to hear. */
export const talkHold = (text: string) => Math.max(1.9, 0.9 + text.length * 0.055);

const BOTH = ["man", "woman"] as const;
export type Recording = { voice: "man" | "woman"; text: string; from: Origin };
export const BANTER_SPOKEN: Recording[] = (Object.keys(BANTER) as Origin[]).flatMap((from) =>
  BANTER[from].flatMap((pair) =>
    BOTH.flatMap((driver) => BOTH.flatMap((rider) => [
      { voice: rider, text: gendered(pair.rider, driver, rider), from },
      { voice: driver, text: gendered(pair.driver, driver, rider), from: "egypt" as const },
    ])),
  ),
);
