import type { RiderVoice } from "./rider-lines.ts";
import type { RiderType } from "./rider-mood.ts";

export type SwerveTracker = { lastSign: number; flips: number; timer: number };

export const createSwerveTracker = (): SwerveTracker => ({ lastSign: 0, flips: 0, timer: 0 });

/** True when the driver throws the wheel one way and then the other, quickly and at speed. */
export function detectSwerve(tracker: SwerveTracker, steer: number, speed: number, dt: number): boolean {
  tracker.timer = Math.max(0, tracker.timer - dt);
  if (tracker.timer <= 0) {
    tracker.flips = 0;
    tracker.lastSign = 0;
  }
  if (speed < 6.5 || Math.abs(steer) < 0.55) return false;
  const sign = Math.sign(steer);
  if (sign === tracker.lastSign) return false;
  tracker.lastSign = sign;
  tracker.flips += 1;
  tracker.timer = 1.6;
  // One turn is just a turn. Left, right, left is a weave.
  if (tracker.flips < 3) return false;
  tracker.flips = 0;
  return true;
}

export type TalkKind = "thrill" | "fear" | "question" | "sorry" | "welcome";
/**
 * Recorded lines. A name typed by the player can't be recorded, so they say "ya osta" instead.
 * {d:...|...} is for a man or a woman driving, and {r:...|...} for a man or a woman riding.
 */
const THRILL: string[] = [
  "يا {d:ابن|بنت} اللعيبة يا أسطى!",
  "يا حلاوتك! كمان غرزة يا أسطى!",
  "إيه الجمال ده يا أسطى، {d:سواق عالمي|سواقة عالمية}!",
];
const FEAR: string[] = [
  "يا ساتر استر! هتموتنا يا أسطى!",
  "بالراحة ربنا يباركلك يا أسطى، أنا عندي عيال!",
  "يا لهوي! امسك الدركسيون كويس يا أسطى!",
  "يا لهوي! امسك الجادون كويس يا أسطى!",
];
const REPLIES: Record<TalkKind, string[]> = {
  thrill: ["ده لسه التقيل جاي، {r:استمتع|استمتعي} بالرحلة!", "{d:ملك|ملكة} الشارع يا {r:باشا|هانم}!"],
  fear: [
    "{r:متخافش، معاك|متخافيش، معاكي} الأسطى، {r:إنت|إنتي} في أمان!",
    "حقك عليا، ههدّي السرعة حالاً!",
  ],
  question: [
    "ثواني وهنكون هناك، الطريق سالك!",
    "{r:متقلقش|متقلقيش}، أنا {d:عارف|عارفة} كل الاختصارات!",
  ],
  sorry: ["معلش يا {r:باشا|هانم}، الزحمة صعبة!", "حاضر، من عينيا!"],
  welcome: ["{r:اتفضل يا باشا، نوّرت|اتفضلي يا هانم، نوّرتي}!", "يلا بينا، هيلا هوب!"],
};

/** What the driver says to the rival and to himself. */
export const DRIVER_LINES = { beat: "مش هتلحقني يا نجم!", climb: "أيوه بقى، خطوة لقدام!" };
/** What people shout when the journey moves on, and what the driver says about it. */
export const LIFE_CHEER = { man: "ألف مبروك يا أسطى! تستاهل كل خير!", woman: "زغرودة للأسطى! مبروك يا أجدع أسطى!", drive: "التعب ما راحش على الفاضي!", goal: "هدف جديد اتحقق! يلا على اللي بعده!" };
export const RIVAL_LINES = { steal: "الزبون ده بتاعي يا نجم!", start: "الشارع ده بتاعي يا أسطى!" };
export const LOYAL = { man: "لأ، أنا مستني الأسطى!", woman: "لأ، أنا مستنية الأسطى!" };

export const gendered = (text: string, driver: RiderVoice, rider: RiderVoice) =>
  text.replace(/\{([dr]):([^|}]*)\|([^}]*)\}/g, (_, who: string, man: string, woman: string) => ((who === "d" ? driver : rider) === "woman" ? woman : man));

export function pickDialogue(kind: TalkKind, seed: number, driver: RiderVoice = "man", rider: RiderVoice = "man", bars = false) {
  const at = Math.abs(Math.trunc(seed));
  const say = (line: string) => gendered(line, driver, rider);
  const asked = kind === "thrill" ? THRILL[at % 3]! : kind === "fear" ? FEAR.filter((line) => !line.includes(bars ? "الدركسيون" : "الجادون"))[at % 3]! : null;
  const reply = say(REPLIES[kind][at % REPLIES[kind].length]!);
  return { rider: asked ? say(asked) : null, driver: reply };
}

/** Young and hurried riders love a weave, calm ones hate it, and the rest go by how the trip feels so far. */
export const swerveMood = (type: RiderType, mood: number): "thrill" | "fear" => (type === "hurry" || (type === "normal" && mood >= 60) ? "thrill" : "fear");

export const THRILL_TIP = 4;
export const THRILL_TIP_MAX = 20;

const BOTH = ["man", "woman"] as const;
/** Every recorded line with the voice that says it, for the recording script and the test. */
export const SPOKEN: Array<{ voice: "man" | "woman"; text: string }> = [
  ...BOTH.flatMap((driver) => BOTH.flatMap((rider) => [
    ...[...THRILL, ...FEAR].map((line) => ({ voice: rider, text: gendered(line, driver, rider) })),
    ...Object.values(REPLIES).flat().map((line) => ({ voice: driver, text: gendered(line, driver, rider) })),
  ])),
  ...BOTH.flatMap((voice) => [...Object.values(DRIVER_LINES), LOYAL[voice], LIFE_CHEER[voice], LIFE_CHEER.drive, LIFE_CHEER.goal].map((text) => ({ voice, text }))),
  ...Object.values(RIVAL_LINES).map((text) => ({ voice: "man" as const, text })),
];
