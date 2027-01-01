import { gendered } from "./dialogue.ts";
import type { RideAccountKey } from "./profile.ts";
import { riderFrom, type Origin, type RiderVoice } from "./rider-lines.ts";

export type TalkTime = "board" | "late" | "ride" | "scare" | "thrill" | "drop" | "dropLate";
/** The rider says something and the driver answers. {d:..|..} and {r:..|..} are for a man or a woman driving or riding. */
const CARS = ["car", "suv"] as const;
const OPEN = ["tuk", "scooter"] as const;
const SEATED = ["tuk", "car", "suv"] as const;
type Pair = { when: TalkTime; rider: string; driver: string; /** What a line in another language means, for whoever edits it. It is never shown. */ mean?: string; /** Only on the way to the Pyramids. */ giza?: true; /** Only on a road of Cairo. */ cairo?: true; /** Only in these vehicles. */ on?: readonly RideAccountKey[] };

/** Visitors speak English, and the driver answers in his own English. */
const FOREIGN: Pair[] = [
  { when: "board", giza: true, rider: "Hello my friend! To the Pyramids, please!", driver: "Welcome to Egypt, my friend! Let's go!" },
  { when: "board", rider: "Is this a taxi or a roller coaster?", driver: "Both, my friend! And only one ticket!" },
  { when: "late", rider: "I waited so long, I got a sunburn!", driver: "No problem! Free tan, from Egypt with love!" },
  { when: "ride", rider: "Is the traffic always like this?", driver: "No, no! Today it is very quiet!" },
  { when: "ride", rider: "Why is everybody honking?", driver: "This is not noise, this is our music!" },
  { when: "ride", rider: "What does five minutes mean in Egypt?", driver: "Maybe five, maybe fifty. Drink tea and relax!" },
  { when: "scare", rider: "Whoa! Slow down, please!", driver: "Don't worry! I have a license, somewhere!" },
  { when: "thrill", rider: "That was amazing! Do it again!", driver: "Hold on tight! Number one driver in Egypt!" },
  { when: "drop", rider: "Best ride of my life! Thank you!", driver: "Thank you! Give me five stars, and one falafel!" },
  { when: "dropLate", rider: "My hair was straight when I got in!", driver: "Now you look like a movie star!" },
  { when: "board", giza: true, rider: "Good morning! Can we see the Sphinx?", driver: "Yes! He is waiting, and he never moves!" },
  { when: "board", giza: true, rider: "How much to the Pyramids?", driver: "For you, special price! Same price, but special!" },
  { when: "board", giza: true, rider: "Do you know the way to Giza?", driver: "My friend, the Pyramids are hard to miss!" },
  { when: "late", cairo: true, rider: "I almost became a mummy waiting here!", driver: "Perfect! The museum is on our way!" },
  { when: "late", rider: "You said two minutes, an hour ago!", driver: "Egyptian minutes, very big size!" },
  { when: "ride", cairo: true, rider: "Are the Pyramids really that big?", driver: "Big? I can see them from my kitchen!" },
  { when: "ride", rider: "Who built the Pyramids?", driver: "My grandfather's grandfather! No elevator, no coffee!" },
  { when: "ride", rider: "Is Egyptian food spicy?", driver: "No, only the drivers are spicy!" },
  { when: "ride", on: SEATED, rider: "Why is this seat so soft?", driver: "First class, my friend! Business class is the roof!" },
  { when: "ride", giza: true, rider: "Can I ride a camel there?", driver: "Yes, but the camel has no nitro!" },
  { when: "ride", rider: "What is that strange sound?", driver: "She is singing! Old Egyptian song!" },
  { when: "ride", rider: "Do you have Wi-Fi?", driver: "No Wi-Fi, but very strong tea!" },
  { when: "ride", rider: "Is this lane for cars?", driver: "In Egypt, a lane is only a suggestion!" },
  { when: "scare", rider: "That wall was very close!", driver: "The wall is fine! Don't worry about it!" },
  { when: "scare", rider: "I think I saw my whole life!", driver: "Good movie? Wait for part two!" },
  { when: "thrill", rider: "This is faster than my airplane!", driver: "And more leg room, my friend!" },
  { when: "thrill", rider: "I want to drive like you!", driver: "Easy! First, make friends with the horn!" },
  { when: "drop", giza: true, rider: "Wow! The Pyramids are right there!", driver: "I told you! Four thousand years, and no delay!" },
  { when: "drop", rider: "This is my favorite memory of Egypt!", driver: "Come back tomorrow, I'll make you another one!" },
  { when: "dropLate", rider: "We took the scenic route, right?", driver: "Yes! Extra scenery, no extra charge!" },
];

/** Guests from the Gulf speak their own Arabic, and the driver answers in Egyptian. */
const GULF: Pair[] = [
  { when: "board", giza: true, rider: "هلا بالغالي! ودّنا الأهرامات لو سمحت!", driver: "يا أهلاً يا {r:باشا|هانم}! الأهرامات مستنياك من سبع تلاف سنة!" },
  { when: "board", on: CARS, rider: "يا زين مصر وأهلها! امش بنا!", driver: "مصر نوّرت بيك! اربط الحزام وسيب الباقي عليا!" },
  { when: "board", on: OPEN, rider: "يا زين مصر وأهلها! امش بنا!", driver: "مصر نوّرت بيك! امسك كويس وسيب الباقي عليا!" },
  { when: "late", on: CARS, rider: "وينك؟ ذبحنا الحر!", driver: "معلش يا {r:باشا|هانم}، كنت بلمّع العربية عشانك!" },
  { when: "late", on: OPEN, rider: "وينك؟ ذبحنا الحر!", driver: "معلش يا {r:باشا|هانم}، كنت بلمّع المكنة عشانك!" },
  { when: "ride", rider: "شلون تسوقون في هالزحمة؟", driver: "بالبركة يا {r:باشا|هانم}، وبالكلاكس!" },
  { when: "ride", rider: "وش هالكشري اللي الكل يمدحه؟", driver: "ده رز ومكرونة وعدس متخانقين في طبق واحد!" },
  { when: "ride", rider: "كم باقي ونوصل؟", driver: "خمس دقايق مصري، يعني نص ساعة سويسري!" },
  { when: "scare", rider: "هدّ شوي! قلبي طاح في رجلي!", driver: "{r:متقلقش|متقلقيش}، هنجيبه وإحنا راجعين!" },
  { when: "thrill", rider: "كفو عليك! سواقتك ولا أروع!", driver: "ده أنا لسه بسخّن يا {r:باشا|هانم}!" },
  { when: "drop", rider: "ما قصّرت، عساك على القوة!", driver: "مصر كلها تحت أمرك يا {r:باشا|هانم}!" },
  { when: "dropLate", rider: "وصلنا؟ أحسبنا رحنا ليبيا ورجعنا!", driver: "دي جولة سياحية هدية من المحل!" },
];

/** Sudanese riders. The driver answers in Egyptian. */
const SUDAN: Pair[] = [
  { when: "board", rider: "إزيك يا زول! كيفك، تمام؟", driver: "تمام التمام! {r:نوّرت|نوّرتي} مصر!" },
  { when: "board", giza: true, rider: "ودّينا الأهرامات يا زول!", driver: "حالاً! ونسلّم على أبو الهول كمان!" },
  { when: "late", rider: "وين إنت يا زول؟ السخانة كتلتنا!", driver: "معلش، كنت بجيبلك شوية هوا!" },
  { when: "ride", rider: "الزحمة دي عندكم كل يوم؟", driver: "لأ، في العيد بنزوّدها شوية!" },
  { when: "ride", rider: "المشوار لسه بعيد؟", driver: "قريب! أقرب من الخرطوم بكتير!" },
  { when: "ride", cairo: true, rider: "النيل ده جاي من عندنا!", driver: "وإحنا بنستقبله بالأحضان كل يوم!" },
  { when: "ride", rider: "عندكم شاي بلبن مظبوط؟", driver: "عندنا، بس قهوتكم تكسب!" },
  { when: "scare", rider: "بالراحة يا زول! قلبي وقف!", driver: "{r:متقلقش|متقلقيش}، معايا وصلة كهربا!" },
  { when: "thrill", rider: "يا سلام عليك! سواقتك سمحة خلاص!", driver: "ده أنا كنت {d:ماشي|ماشية} على مهلي!" },
  { when: "drop", rider: "تسلم يا زول، ما قصّرت تب!", driver: "مصر والسودان حتة واحدة يا {r:غالي|غالية}!" },
  { when: "dropLate", rider: "وصلنا؟ قلت الخرطوم أقرب!", driver: "المرة الجاية نعدّي عليها في السكة!" },
];

/** Yemeni riders. */
const YEMEN: Pair[] = [
  { when: "board", rider: "حيّا بك يا خبير! كيف حالك؟", driver: "زي الفل! يا أهلاً بأهل اليمن!" },
  { when: "board", giza: true, rider: "شلّنا الأهرامات يا صاحبي!", driver: "على راسي! وأبو الهول مستنيك!" },
  { when: "late", rider: "فينك يا خبير؟ يبسنا من الشمس!", driver: "معلش، دي شمس مصري أصلي!" },
  { when: "ride", rider: "ليش الزحمة هكذا؟", driver: "كلهم جايين يسلّموا {r:عليك|عليكي}!" },
  { when: "ride", rider: "معاكم سلتة هنا؟", driver: "معانا كشري، ابن عمها من بعيد!" },
  { when: "ride", cairo: true, rider: "صنعاء عالية، وأنتم كله سهل!", driver: "عشان كده بنطلع الهرم نشوفكم!" },
  { when: "ride", rider: "بكم هذا المشوار؟", driver: "لأهل البن، الحساب فنجان قهوة!" },
  { when: "scare", rider: "على مهلك يا خبير! قلبي هرب!", driver: "هنلحقه! إحنا أسرع منه!" },
  { when: "thrill", rider: "تمام يا خبير! سواقتك عسل دوعني!", driver: "وعسل صافي، من غير شمع!" },
  { when: "drop", rider: "تسلم يا صاحبي، كفّيت ووفّيت!", driver: "نوّرتونا يا أصل العرب!" },
  { when: "dropLate", rider: "وصلنا؟ ظنيت بنروح صنعاء!", driver: "المرة الجاية نجيب جواز السفر!" },
];

/** Somali riders speak Somali. */
const SOMALIA: Pair[] = [
  { when: "board", rider: "Iska warran, walaal?", mean: "إزيك يا أخويا؟", driver: "زي الفل! يا أهلاً بالصومال!" },
  { when: "board", giza: true, rider: "Ahraamta i gee, walaal!", mean: "خدني الأهرامات!", driver: "الأهرامات؟ دي أول كلمة أفهمها!" },
  { when: "late", rider: "Maxaad u daahday? Waan daalay!", mean: "اتأخرت ليه؟ أنا تعبت!", driver: "معلش، لفّيت الشارع بدوّر عليك!" },
  { when: "ride", cairo: true, rider: "Qaahira waa magaalo qurux badan!", mean: "القاهرة مدينة جميلة أوي!", driver: "جميلة، بس مبتنامش زيي!" },
  { when: "ride", rider: "Meeshu ma fog tahay?", mean: "المكان بعيد؟", driver: "لأ، فركة كعب وإحنا قاعدين!" },
  { when: "ride", rider: "Waa imisa lacagtu?", mean: "الحساب كام؟", driver: "زي المكتوب، والابتسامة هدية!" },
  { when: "scare", rider: "Tartiib, walaal! Waan baqay!", mean: "بالراحة! أنا خفت!", driver: "أنا كمان خفت، بس {d:ساكت|ساكتة}!" },
  { when: "thrill", rider: "Aad baad u fiican tahay!", mean: "إنت شاطر جداً!", driver: "مش {d:فاهم|فاهمة}، بس شكلها حلوة! شكراً!" },
  { when: "drop", rider: "Mahadsanid, walaal! Nabad gelyo!", mean: "شكراً! مع السلامة!", driver: "نبد جليو! {r:شوف|شوفي}، اتعلمت صومالي!" },
  { when: "dropLate", rider: "Ugu dambayn waan gaarnay!", mean: "أخيراً وصلنا!", driver: "المهم الوصول، واللفة هدية!" },
];

/** Small talk on the way with everybody else. */
const EGYPT: Pair[] = [
  { when: "ride", on: SEATED, rider: "هو العداد ده شغال ولا ديكور؟", driver: "شغال يا {r:باشا|هانم}، بس خجول شوية!" },
  { when: "ride", rider: "إنت معاك رخصة يا أسطى؟", driver: "معايا رخصة، بس ناقص أعرف مكانها!" },
  { when: "ride", rider: "هو إحنا رايحين ولا راجعين؟", driver: "على حسب، {r:دافع|دافعة} رايح بس ولا رايح جاي؟" },
  { when: "ride", on: CARS, rider: "العربية دي بتطلع صوت غريب!", driver: "ده مش صوت غريب، دي بتغني من الفرحة!" },
  { when: "ride", on: ["tuk"], rider: "التوكتوك ده بيطلع صوت غريب!", driver: "ده مش صوت غريب، ده بيغني من الفرحة!" },
  { when: "ride", on: ["scooter"], rider: "الاسكوتر ده بيطلع صوت غريب!", driver: "ده مش صوت غريب، ده بيغني من الفرحة!" },
  { when: "ride", rider: "{d:شايف|شايفة} المطب اللي قدامك ده؟", driver: "ده صاحبي، وبسلّم عليه كل يوم!" },
  { when: "ride", rider: "بسرعة يا أسطى، ورايا فرح!", driver: "{r:متقلقش|متقلقيش}، العريس لسه بيدوّر على الشراب!" },
  { when: "ride", rider: "بكام المشوار للحبايب؟", driver: "للحبايب زي الغرب، بس بابتسامة!" },
  { when: "ride", rider: "هي الدنيا حر ولا أنا بس؟", driver: "ده تكييف طبيعي، بس على الوضع الساخن!" },
  { when: "ride", on: SEATED, rider: "ممكن توطّي الراديو شوية؟", driver: "الراديو مقفول، ده جاري بيتخانق!" },
  { when: "ride", rider: "{d:إنت باصص|إنتي باصة} على الطريق ولا عليا؟", driver: "أنا ببص على الطريق، والطريق بيبص عليا!" },
  { when: "ride", rider: "هنوصل النهارده ولا أكلّم أهلي؟", driver: "كلّمهم، وقولهم يحطوا الغدا كمان!" },
  { when: "ride", rider: "إيه الريحة الحلوة دي؟", driver: "ده ساندوتش طعمية، وممنوع اللمس!" },
  { when: "ride", rider: "إحنا في شارع ولا في فيلم أكشن؟", driver: "فيلم أكشن، {r:وإنت البطل|وإنتي البطلة}!" },
  { when: "ride", rider: "الكلاكس ده لازمته إيه؟", driver: "ده بيقول صباح الخير للي قدامنا!" },
  { when: "ride", rider: "معاك فكة ميتين؟", driver: "معايا فكة ضحك، تنفع؟" },
  { when: "ride", rider: "ليه كل السواقين بيفهموا في الكورة؟", driver: "عشان المدرب مبيردش على تليفوناتنا!" },
  { when: "ride", rider: "هو ده طريق مختصر؟", driver: "مختصر أوي، بس بياخد وقت أطول شوية!" },
  { when: "ride", on: CARS, rider: "{d:إنت بتكلّم|إنتي بتكلّمي} العربية ليه؟", driver: "عشان لو زعلت هنكمّل زقّ!" },
  { when: "ride", on: OPEN, rider: "{d:إنت بتكلّم|إنتي بتكلّمي} المكنة ليه؟", driver: "عشان لو زعلت هنكمّل زقّ!" },
  { when: "ride", rider: "{d:ممكن تقف|ممكن تقفي} هنا ثانية؟", driver: "الثانية عندنا بعشر دقايق!" },
  { when: "ride", on: SEATED, rider: "الكرسي ده مريح أوي!", driver: "طبعاً، ده كان في صالون حماتي!" },
  { when: "ride", rider: "أنا نسيت أنا {r:رايح|رايحة} فين!", driver: "ولا يهمك، نلف لحد ما {r:تفتكر|تفتكري}!" },
  { when: "ride", rider: "هو فيه تكييف؟", driver: "فيه، بس بيشتغل لما نجري!" },
  { when: "ride", rider: "الجو النهارده شوربة!", driver: "يبقى ناقصنا ليمون وعيش!" },
  { when: "ride", rider: "فطرت إيه يا أسطى؟", driver: "فول! والفول هو اللي سايق دلوقتي!" },
  { when: "ride", rider: "{d:سايق|سايقة} من إمتى؟", driver: "من النهارده الصبح، بس {d:موهوب|موهوبة}!" },
  { when: "ride", rider: "سمّعنا أغنية حلوة يا أسطى!", driver: "هغني أنا، ومفيش استرداد فلوس!" },
  { when: "ride", rider: "فيه زحمة قدام ولا إيه؟", driver: "دي مش زحمة، دي صورة جماعية!" },
  { when: "ride", rider: "أنا {r:متأخر|متأخرة} نص ساعة!", driver: "نص ساعة؟ ده كده بدري!" },
  { when: "ride", rider: "المراية دي بتعمل إيه؟", driver: "بشوف فيها شكلي وأنا بسوق حلو!" },
  { when: "ride", rider: "البنزين هيكفّي؟", driver: "هيكفّي، والباقي نكمّله بالنيّة!" },
  { when: "ride", rider: "ينفع أدفع بكرة؟", driver: "ينفع، وأوصّلك بكرة برضه!" },
  { when: "ride", rider: "دي أحلى توصيلة النهارده!", driver: "بس {r:متقولش|متقوليش} للتانيين، هيغيروا!" },
];

export const BANTER: Record<Origin, Pair[]> = { foreign: FOREIGN, gulf: GULF, sudan: SUDAN, yemen: YEMEN, somalia: SOMALIA, egypt: EGYPT };

/** The next exchange that was not heard on this trip. The turn moves on, so trips do not repeat each other. */
export function pickBanter(name: string, when: TalkTime, turn: number, heard: ReadonlySet<string>, driver: RiderVoice, rider: RiderVoice, where: { giza?: boolean; cairo?: boolean; ride?: RideAccountKey } = {}) {
  const open = BANTER[riderFrom(name)].filter((pair) => pair.when === when && !heard.has(pair.rider) && (where.giza || !pair.giza) && (where.cairo !== false || !pair.cairo) && (!pair.on || pair.on.includes(where.ride ?? "tuk")));
  // On the way to the Pyramids, whoever has something to say about them says that.
  const about = open.filter((pair) => pair.giza);
  const fresh = about.length ? about : open;
  const pair = fresh[Math.abs(Math.trunc(turn)) % Math.max(1, fresh.length)];
  if (!pair) return null;
  return { key: pair.rider, rider: gendered(pair.rider, driver, rider), driver: gendered(pair.driver, driver, rider) };
}

/** Long enough to hear. */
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
