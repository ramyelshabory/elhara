import type { RideAccountKey } from "./profile.ts";

export type RiderVoice = "man" | "woman" | "crate";

export type LineCard = {
  id: string;
  situation: string;
  voice: RiderVoice;
  lines: string[];
};

/** Every line the passenger can say, in street Egyptian, grouped by what just happened. */
export const LINE_BOOK: LineCard[] = [
  { id: "board-ok-man", situation: "راجل بيركب وأنت جيت في الميعاد", voice: "man", lines: ["يلا بينا يا معلم", "اتوكلنا يا وحش", "يلا بينا، بس سيبني عايش!", "سلامو عليكو، وديني"] },
  { id: "board-ok-woman", situation: "بنت بتركب وأنت جيت في الميعاد", voice: "woman", lines: ["يلا يا حبوب متتأخرش", "سلامو عليكو، على مهلك", "يلا بينا قبل ما أتأخر", "يلا بينا، بس سيبني عايشة!"] },
  { id: "board-ok-crate", situation: "البضاعة اتركبت في الميعاد", voice: "crate", lines: ["حمل وخد بالك يا معلم", "البضاعة اتركبت، يلا بينا", "توصلها سليمة يا وحش"] },
  { id: "board-late-man", situation: "راجل استناك وانت اتأخرت عليه", voice: "man", lines: ["اتأخرت ليه يا ياسطي", "يا عم أنا واقف من بدري، فينك", "كنت هموت من الانتظار يا معلم"] },
  { id: "board-late-woman", situation: "بنت استنتاك وانتي اتأخرت عليها", voice: "woman", lines: ["اتأخرت ليه يا ياسطي", "فينك من بدري يا حبوب", "يا نهار أسود، أنا واقفة من زمان"] },
  { id: "board-late-crate", situation: "الطلب اتأخر على التحميل", voice: "crate", lines: ["الطلب اتأخر يا معلم", "البضاعة استنتك كتير أوي", "اتأخرت على التحميل يا عم"] },
  { id: "hurry-man", situation: "راجل مستعجل وأنت لسه في السكة", voice: "man", lines: ["بسرعة يا معلم", "بسرعة، أنا هتأخر على الشغل", "بسرعة دوس بنزين يا ياسطي", "بسرعة، العربية وراك يا عم", "بسرعة، الأكل هيبرد والبيت هيسخن!"] },
  { id: "hurry-woman", situation: "بنت مستعجلة وأنت لسه في السكة", voice: "woman", lines: ["بسرعة يا حبوب", "بسرعة، هتأخر على الميعاد", "بسرعة يا سواق دوس", "بسرعة، الزحمة دي هتودينا", "بسرعة، الأكل هيبرد والبيت هيسخن!"] },
  { id: "hurry-crate", situation: "البضاعة مستعجلة", voice: "crate", lines: ["بسرعة، البضاعة هتبوظ", "بسرعة يا معلم الحق الطلب", "بسرعة قبل ما الكراتين تقع"] },
  { id: "drop-early-man", situation: "راجل نزل وأنت موصله بدري", voice: "man", lines: ["متشكرين يا زميلي", "تسلم إيدك يا معلم", "ربنا يخليك، جيت في الميعاد", "وصلنا بدري؟! اقرصني أتأكد!"] },
  { id: "drop-early-woman", situation: "بنت نزلت وأنت موصلها بدري", voice: "woman", lines: ["متشكرين يا حبوب", "تسلم يا قمر", "كده الشياكة يا حبوب", "وصلنا بدري؟! اقرصني أتأكد!"] },
  { id: "drop-early-crate", situation: "البضاعة وصلت في الميعاد", voice: "crate", lines: ["توصل سليمة، تسلم إيدك", "الطلب وصل يا معلم", "كده تمام، خد فلوسك"] },
  { id: "drop-late-man", situation: "راجل نزل متأخر ومتضايق", voice: "man", lines: ["زهقتنا يا عم", "اتأخرت ليه يا ياسطي", "كنت هروح ماشي أسرع منك", "اتأخرنا لدرجة إن دقني طلعت!"] },
  { id: "drop-late-woman", situation: "بنت نزلت متأخرة ومتضايقة", voice: "woman", lines: ["زهقتنا يا عم", "اتأخرت أوي يا حبوب", "فلوسك اتفضل، بس المرة الجاية بدري", "اتأخرنا لدرجة إن الموضة اتغيّرت!"] },
  { id: "drop-late-crate", situation: "الطلب وصل متأخر", voice: "crate", lines: ["زهقتنا يا عم، الطلب اتأخر", "الكراتين وصلت متأخرة", "فلوسك من غير بقشيش"] },
  { id: "drop-late-hit-man", situation: "راجل نزل متأخر وفيه خبطات", voice: "man", lines: ["زهقتنا يا عم، التوكتوك بيرقص", "زهقتنا يا عم، التاكسي بيرقص", "زهقتنا يا عم، الجيب دي بتنطط", "زهقتنا يا عم، الاسكوتر بيرقص"] },
  { id: "drop-late-hit-woman", situation: "بنت نزلت متأخرة وفي خبطات", voice: "woman", lines: ["زهقتنا يا عم، والخبطات دي كمان"] },
  { id: "drop-late-hit-crate", situation: "البضاعة اتأخرت واتخلعت", voice: "crate", lines: ["زهقتنا يا عم، البضاعة اتخلعت"] },
  { id: "drop-late-horn-man", situation: "راجل نزل متأخر وأنت بتزمر", voice: "man", lines: ["زهقتنا يا عم، بطل زمارة"] },
  { id: "drop-late-horn-woman", situation: "بنت نزلت متأخرة وأنت بتزمر", voice: "woman", lines: ["زهقتنا يا عم بالزمارة"] },
  { id: "drop-late-drift-man", situation: "راجل نزل متأخر بعد لفات", voice: "man", lines: ["زهقتنا يا عم من اللفات"] },
  { id: "drop-late-drift-woman", situation: "بنت نزلت متأخرة بعد لفات", voice: "woman", lines: ["زهقتنا يا عم، لفاتك طلعت روحي"] },
  { id: "drop-hit-man", situation: "راجل نزل في الميعاد بس فيه خبطة", voice: "man", lines: ["متشكرين، بس التوكتوك بيرقص يا عم", "متشكرين، بس التاكسي بيرقص يا عم", "متشكرين، بس الجيب دي بتنط زي الكنغر", "متشكرين، بس الاسكوتر ده محتاج دكتور عظام"] },
  { id: "drop-hit-woman", situation: "بنت نزلت في الميعاد بس فيه خبطة", voice: "woman", lines: ["متشكرين يا حبوب، بس الخبطة دي زيادة"] },
  { id: "drop-hit-crate", situation: "البضاعة وصلت بس اتزحلقت", voice: "crate", lines: ["وصلت، بس البضاعة اتزحلقت"] },
  { id: "drop-horn-man", situation: "راجل نزل وأنت كنت بتزمر", voice: "man", lines: ["متشكرين، بس بطل زمارة يا عم"] },
  { id: "drop-horn-woman", situation: "بنت نزلت وأنت كنت بتزمر", voice: "woman", lines: ["متشكرين يا حبوب، بس الزمارة دي ليه"] },
  { id: "drop-drift-man", situation: "راجل نزل بعد لفات كتير", voice: "man", lines: ["متشكرين، بس اللفة دي مجنونة"] },
  { id: "drop-drift-woman", situation: "بنت نزلت بعد لفات كتير", voice: "woman", lines: ["متشكرين يا حبوب، لفاتك طلعت روحي"] },
  { id: "drift-man", situation: "راجل معاك وأنت بتعمل غرز", voice: "man", lines: ["يا نهار أسود، اللفة دي طلعت روحي", "يا معلم التوكتوك بيطير", "يا معلم التاكسي بيطير", "يا معلم الجيب دي بتطير", "يا معلم الاسكوتر بيطير", "يا معلم الأتوبيس بيطير", "يا معلم الميكروباص بيطير", "بطني اتقلبت من الغرز دي", "يا لهوي! هنقلب يا أسطى!", "إنت بتعمل غرز بيا يا عم؟!", "امسك نفسك يا كابتن قلبي وقع في رجلي!"] },
  { id: "drift-woman", situation: "بنت معاكي وأنت بتعمل غرز", voice: "woman", lines: ["يا حبوب اللفة دي مجنونة", "يا نهار أسود، أنا هقع", "غرز إيه دي يا أسطى، بطني اتلغبطت", "يا لهوي! هنقلب يا أسطى!", "إنت بتعمل غرز بيا يا عم؟!", "امسك نفسك يا كابتن قلبي وقع في رجلي!"] },
  { id: "drift-crate", situation: "البضاعة بتتزحلق في الغرز", voice: "crate", lines: ["الكراتين بتطير يا معلم", "هدي اللف، البضاعة هتقع", "غرز إيه دي على الطلب"] },
  { id: "swerve-man", situation: "راجل معاك وأنت بتغير الاتجاه بسرعة", voice: "man", lines: ["يا عم بتعرج ليه", "يمين وشمال كده ليه يا معلم", "ثبت التوكتوك يا ياسطي"] },
  { id: "swerve-woman", situation: "بنت معاكي وأنت بتغيري الاتجاه بسرعة", voice: "woman", lines: ["بتلف يمين وشمال ليه يا حبوب", "يا نهار أسود، هدي اللف", "أنا دوخت، ثبت العربية"] },
  { id: "swerve-crate", situation: "البضاعة بتترج في اللف السريع", voice: "crate", lines: ["يا عم بترج البضاعة ليه", "ثبت العربية، الكراتين بتتنط", "اللف ده هيوقع الطلب"] },
  { id: "nitro-man", situation: "راجل معاك وأنت ضربت نيترو", voice: "man", lines: ["يا أسطى براحة هنطير!", "إيه يا عم إنت سايق صاروخ؟!", "على مهلك ربنا يباركلك أنا عندي عيال!", "يا ساتر! التوكتوك هيفك مننا!", "يا ساتر! التاكسي هيفك مننا!", "يا ساتر! الجيب هتفك مننا!", "يا ساتر! الاسكوتر هيفك مننا!", "يا ساتر! الأتوبيس هيفك مننا!", "يا ساتر! الميكروباص هيفك مننا!", "براحة، روحي لسه واقفة عند المحطة!"] },
  { id: "nitro-hurry-man", situation: "راجل مستعجل وعاجبه النيترو", voice: "man", lines: ["أيوة كده يا أسطى، دوس!", "هو ده الكلام يا معلم، كمان!"] },
  { id: "brake-man", situation: "راجل معاك وأنت فرملت جامد", voice: "man", lines: ["يا نهار أبيض! سناني كانت هتطير!", "حاسب يا كابتن مش كده!", "إيه يا أسطى بتوقفنا على الكبوت؟", "إيه يا أسطى، كنت هطلع من القزاز!", "إيه يا أسطى، ضهرك كسر مناخيري!", "حاسب! الغدا طلع يسلّم علينا!"] },
  { id: "hit-man", situation: "راجل معاك وأنت خبطت", voice: "man", lines: ["آه يا ضهري!", "خدنا الرصيف معانا يا أسطى!", "مفيش نظر يا كابتن؟!", "إحنا راكبين مواصلة ولا عربية ملاهي؟"] },
  { id: "calm-man", situation: "راجل مبسوط من سواقتك الهادية", voice: "man", lines: ["إيه الحلاوة دي يا أسطى، سواقة معلمين.", "تسلم إيدك، ده أنا هديك بقشيش حلو.", "سواقة ناعمة، كنت هنام وأحلم!"] },
  { id: "nitro-woman", situation: "ست معاك وأنت ضربت نيترو", voice: "woman", lines: ["يا أسطى براحة هنطير!", "إيه يا عم إنت سايق صاروخ؟!", "على مهلك ربنا يباركلك أنا عندي عيال!", "يا ساتر! التوكتوك هيفك مننا!", "يا ساتر! التاكسي هيفك مننا!", "يا ساتر! الجيب هتفك مننا!", "يا ساتر! الاسكوتر هيفك مننا!", "يا ساتر! الأتوبيس هيفك مننا!", "يا ساتر! الميكروباص هيفك مننا!", "براحة، روحي لسه واقفة عند المحطة!"] },
  { id: "nitro-hurry-woman", situation: "ست مستعجلة وعاجبها النيترو", voice: "woman", lines: ["أيوة كده يا أسطى، دوس!", "هو ده الكلام يا معلم، كمان!"] },
  { id: "brake-woman", situation: "ست معاك وأنت فرملت جامد", voice: "woman", lines: ["يا نهار أبيض! سناني كانت هتطير!", "حاسب يا كابتن مش كده!", "إيه يا أسطى بتوقفنا على الكبوت؟", "إيه يا أسطى، كنت هطلع من القزاز!", "إيه يا أسطى، ضهرك كسر مناخيري!", "حاسب! الغدا طلع يسلّم علينا!"] },
  { id: "hit-woman", situation: "ست معاك وأنت خبطت", voice: "woman", lines: ["آه يا ضهري!", "خدنا الرصيف معانا يا أسطى!", "مفيش نظر يا كابتن؟!", "إحنا راكبين مواصلة ولا عربية ملاهي؟"] },
  { id: "calm-woman", situation: "ست مبسوط من سواقتك الهادية", voice: "woman", lines: ["إيه الحلاوة دي يا أسطى، سواقة معلمين.", "تسلم إيدك، ده أنا هديك بقشيش حلو.", "سواقة ناعمة، كنت هنام وأحلم!"] },
  { id: "loud-man", situation: "راجل كبير والسماعات عالية", voice: "man", lines: ["وطي الصوت شوية يا ابني"] },
  { id: "loud-woman", situation: "ست كبيرة والسماعات عالية", voice: "woman", lines: ["وطي البتاع ده يا ابني دماغي وجعتني"] },
];

/** Lines that name a vehicle, or a part of one, and the vehicles they are true for. Any other line suits them all. */
const SUITS: Record<string, readonly RideAccountKey[]> = {
  "يا معلم التاكسي بيطير": ["car"],
  "يا معلم الجيب دي بتطير": ["suv"],
  "يا معلم الاسكوتر بيطير": ["scooter"],
  "يا معلم الأتوبيس بيطير": ["bus"],
  "يا معلم الميكروباص بيطير": ["micro"],
  "يا ساتر! التاكسي هيفك مننا!": ["car"],
  "يا ساتر! الجيب هتفك مننا!": ["suv"],
  "يا ساتر! الاسكوتر هيفك مننا!": ["scooter"],
  "يا ساتر! الأتوبيس هيفك مننا!": ["bus"],
  "يا ساتر! الميكروباص هيفك مننا!": ["micro"],
  "زهقتنا يا عم، التاكسي بيرقص": ["car"],
  "زهقتنا يا عم، الجيب دي بتنطط": ["suv"],
  "زهقتنا يا عم، الاسكوتر بيرقص": ["scooter"],
  "متشكرين، بس التاكسي بيرقص يا عم": ["car"],
  "متشكرين، بس الجيب دي بتنط زي الكنغر": ["suv"],
  "متشكرين، بس الاسكوتر ده محتاج دكتور عظام": ["scooter"],
  "إيه يا أسطى، كنت هطلع من القزاز!": ["tuk"],
  "إيه يا أسطى، ضهرك كسر مناخيري!": ["scooter"],
  "يا معلم التوكتوك بيطير": ["tuk"],
  "يا ساتر! التوكتوك هيفك مننا!": ["tuk"],
  "زهقتنا يا عم، التوكتوك بيرقص": ["tuk"],
  "متشكرين، بس التوكتوك بيرقص يا عم": ["tuk"],
  "ثبت التوكتوك يا ياسطي": ["tuk"],
  "إيه يا أسطى بتوقفنا على الكبوت؟": ["car", "suv", "bus", "micro"],
  "أنا دوخت، ثبت العربية": ["car", "suv"],
};
export const suits = (line: string, ride: RideAccountKey) => SUITS[line]?.includes(ride) ?? true;

const BOOK = new Map(LINE_BOOK.map((card) => [card.id, card]));

const WOMEN = ["أم علي", "نورا", "سلمى", "فاطمة", "دينا", "ياسمين", "هبة", "مروة", "شيماء", "رنا", "آية", "إيما", "صوفي", "نوف", "حصة", "تهاني", "بلقيس", "هودن", "دكتورة سارة", "أبلة منى"];

/** Where a rider comes from decides how they talk. */
export type Origin = "egypt" | "foreign" | "gulf" | "sudan" | "yemen" | "somalia";
const ABROAD: Record<string, Origin> = {
  جون: "foreign", "مستر جون": "foreign", مايك: "foreign", إيما: "foreign", صوفي: "foreign",
  "بو فهد": "gulf", سعود: "gulf", نوف: "gulf", حصة: "gulf",
  عثمان: "sudan", تهاني: "sudan", قحطان: "yemen", بلقيس: "yemen", ليبان: "somalia", هودن: "somalia",
};
export const riderFrom = (name: string): Origin => ABROAD[name] ?? "egypt";

export function riderVoice(name: string, haul = false): RiderVoice {
  if (haul) return "crate";
  return WOMEN.includes(name) ? "woman" : "man";
}

export function pickupIsLate(waited: number, passed: boolean) {
  return passed || waited >= 20;
}

export function tripIsLate(seconds: number, clock: number) {
  return clock > 0 && seconds >= clock * 0.72;
}

export function tripShouldNag(seconds: number, clock: number) {
  return clock > 0 && seconds >= clock * 0.5 && seconds < clock;
}

export function linesFor(id: string) {
  return BOOK.get(id)?.lines ?? ["يا نهار أسود"];
}

function pick(id: string, salt: number, ride: RideAccountKey = "tuk") {
  const lines = linesFor(id).filter((line) => suits(line, ride));
  return lines[Math.abs(Math.trunc(salt)) % lines.length]!;
}

export function boardLine(voice: RiderVoice, late: boolean, salt: number) {
  return pick(`board-${late ? "late" : "ok"}-${voice}`, salt);
}

export function hurryLine(voice: RiderVoice, salt: number) {
  return pick(`hurry-${voice}`, salt);
}

export function driftLine(voice: RiderVoice, salt: number, ride: RideAccountKey = "tuk") {
  return pick(`drift-${voice}`, salt, ride);
}

export function swerveLine(voice: RiderVoice, salt: number, ride: RideAccountKey = "tuk") {
  return pick(`swerve-${voice}`, salt, ride);
}

/** What a rider says about the driving. Goods stay silent here. */
export function rideLine(voice: RiderVoice, event: "nitro" | "brake" | "turn" | "hit" | "smooth", likesSpeed: boolean, salt: number, ride: RideAccountKey = "tuk") {
  if (voice === "crate") return event === "turn" ? driftLine(voice, salt) : null;
  if (event === "nitro") return pick(`nitro-${likesSpeed ? "hurry-" : ""}${voice}`, salt, ride);
  if (event === "turn") return likesSpeed ? null : driftLine(voice, salt, ride);
  return pick(`${event === "smooth" ? "calm" : event}-${voice}`, salt, ride);
}

export type DropMood = {
  late: boolean;
  hits: number;
  horned: boolean;
  drifts: number;
};

export function dropLine(voice: RiderVoice, mood: DropMood, salt: number, ride: RideAccountKey = "tuk") {
  if (mood.late && mood.hits > 0) return pick(`drop-late-hit-${voice}`, salt, ride);
  if (mood.late && mood.horned && voice !== "crate") return pick(`drop-late-horn-${voice}`, salt);
  if (mood.late && mood.drifts > 1 && voice !== "crate") return pick(`drop-late-drift-${voice}`, salt);
  if (mood.late) return pick(`drop-late-${voice}`, salt);
  if (mood.hits > 0) return pick(`drop-hit-${voice}`, salt, ride);
  if (mood.horned && voice !== "crate") return pick(`drop-horn-${voice}`, salt);
  if (mood.drifts > 2 && voice !== "crate") return pick(`drop-drift-${voice}`, salt);
  return pick(`drop-early-${voice}`, salt);
}
