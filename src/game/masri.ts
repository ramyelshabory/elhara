/**
 * Gets phones to read street Egyptian the way it is spoken.
 *
 * A phone voice adds the vowels and case endings of formal Arabic by itself.
 * So the text on screen stays normal, and the voice gets its own spelling:
 * the letters as Cairo says them, and a closed ending on every word.
 *
 * Sound rules follow the Lingualism guide to Egyptian Arabic spelling and
 * Wikipedia's "Egyptian Arabic phonology".
 */
const MARKS = /[\u064B-\u0652\u0670\u0640]/g;
const CLOSED = "\u0652";

/** Words a rule would get wrong, and common ones a formal voice always misreads. */
const WORDS: Record<string, string> = {
  يا: "يا",
  ده: "دَه",
  دي: "دي",
  إيه: "إيهْ",
  ايه: "إيهْ",
  ليه: "ليهْ",
  كده: "كِدَه",
  مش: "مِشْ",
  بس: "بَسّْ",
  أنا: "أنا",
  إنت: "إنتَ",
  انت: "إنتَ",
  أسطى: "أُسطا",
  الأسطى: "الأُسطا",
  معلم: "مِعَلِّمْ",
  معلمين: "مِعَلِّمينْ",
  عم: "عَمّْ",
  أوي: "أَوي",
  والله: "وَلّاهي",
  الله: "أَلّاهْ",
  ربنا: "رَبِّنا",
  على: "عَلا",
  لسه: "لِسَّه",
  كنت: "كُنتْ",
  كانت: "كانِتْ",
  ثانية: "سانيَه",
  مثلا: "مَسَلَن",
  القاهرة: "القاهِرَه",
  قانون: "قانونْ",
  توكتوك: "توكْتوكْ",
  التوكتوك: "إتْتوكْتوكْ",
  نيترو: "نيترو",
  ياسطي: "يَسْطا",
  هيفك: "هَيفُكّْ",
};

function letters(word: string) {
  let out = "";
  for (let i = 0; i < word.length; i++) {
    const c = word[i]!;
    const before = word[i - 1];
    const after = word[i + 1];
    if (c === "ق") out += after === "ي" || before === "ي" ? "ئ" : before === "و" && !after ? "ء" : "أ";
    else if (c === "ث") out += "ت";
    else if (c === "ذ" || c === "ظ") out += "ز";
    else if (c === "ى") out += "ا";
    else out += c;
  }
  return out;
}

function sayWord(raw: string) {
  const word = raw.replace(MARKS, "");
  if (!word) return "";
  const known = WORDS[word];
  if (known) return known;
  // "and", "with" and "for" stick to the next word: وانت، بالزمارة
  if (word.length > 3 && word[0] === "و" && WORDS[word.slice(1)]) return `وِ${WORDS[word.slice(1)]}`;
  let said = letters(word);
  if (said.endsWith("ة")) return `${said.slice(0, -1)}َه`;
  // "yours": إيدك is "eedak", never "eedu-ka".
  if (/[^اوي]ك$/.test(said) && said.length > 3) said = `${said.slice(0, -1)}َك`;
  return /[اويه]$/.test(said) ? said : said + CLOSED;
}

export function masri(text: string) {
  return text
    .replace(/[\u0621-\u0652\u0670]+/g, sayWord)
    .replace(/\s+/g, " ")
    .trim();
}

export type VoiceInfo = { name: string; lang: string; voiceURI?: string };

const WOMAN = /female|woman|salma|hoda|laila|sara|zeina|amina|mariam|سلمى|هدى/i;
const MAN = /(?<!fe)male|shakir|maged|tarik|hamed|شاكر|ماجد/i;

/** Egyptian first, then any Arabic one. No Arabic voice means no speech at all. */
export function chooseVoice<T extends VoiceInfo>(voices: T[], woman: boolean): T | null {
  let best: T | null = null;
  let top = 0;
  for (const voice of voices) {
    const lang = voice.lang.replace("_", "-").toLowerCase();
    if (!/^ar\b/.test(lang)) continue;
    const label = `${voice.name} ${voice.voiceURI ?? ""}`;
    const score = 10 + (lang === "ar-eg" || /egypt|مصر/i.test(label) ? 100 : 0) + ((woman ? WOMAN : MAN).test(label) ? 20 : 0) - ((woman ? MAN : WOMAN).test(label) ? 5 : 0);
    if (score > top) {
      top = score;
      best = voice;
    }
  }
  return best;
}
