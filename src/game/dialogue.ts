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
 * `said` is the recorded line. A name typed by the player can't be recorded, so the voice says "ya osta" instead.
 * {d:...|...} is for a man or a woman driving, and {r:...|...} for a man or a woman riding.
 */
type Line = { text: string; said: string };
const same = (text: string): Line => ({ text, said: text });

const THRILL: Line[] = [
  { text: "هاهاها! يا {d:ابن|بنت} اللعيبة يا {name}!", said: "يا {d:ابن|بنت} اللعيبة يا أسطى!" },
  { text: "يا حلاوتك! كمان غرزة يا {name}، هاهاها!", said: "يا حلاوتك! كمان غرزة يا أسطى!" },
  { text: "إيه الجمال ده يا {name}، {d:سواق عالمي|سواقة عالمية}!", said: "إيه الجمال ده يا أسطى، {d:سواق عالمي|سواقة عالمية}!" },
];
const FEAR: Line[] = [
  { text: "يا ساتر استر! هتموتنا يا {name}!", said: "يا ساتر استر! هتموتنا يا أسطى!" },
  { text: "بالراحة ربنا يباركلك يا {name}، أنا عندي عيال!", said: "بالراحة ربنا يباركلك يا أسطى، أنا عندي عيال!" },
  { text: "يا لهوي! امسك الدركسيون كويس يا {name}!", said: "يا لهوي! امسك الدركسيون كويس يا أسطى!" },
];
const REPLIES: Record<TalkKind, Line[]> = {
  thrill: [same("ده لسه التقيل جاي، {r:استمتع|استمتعي} بالرحلة!"), same("{d:ملك|ملكة} الشارع يا {r:باشا|هانم}!")],
  fear: [
    { text: "{r:متخافش، معاك|متخافيش، معاكي} {Name}، {r:إنت|إنتي} في أمان!", said: "{r:متخافش، معاك|متخافيش، معاكي} الأسطى، {r:إنت|إنتي} في أمان!" },
    same("حقك عليا، ههدّي السرعة حالاً!"),
  ],
  question: [
    same("ثواني وهنكون هناك، الطريق سالك!"),
    { text: "{r:متقلقش|متقلقيش}، {Name} {d:عارف|عارفة} كل اختصارات الحارة!", said: "{r:متقلقش|متقلقيش}، أنا {d:عارف|عارفة} كل اختصارات الحارة!" },
  ],
  sorry: [same("معلش يا {r:باشا|هانم}، الزحمة صعبة!"), same("حاضر، من عينيا!")],
  welcome: [same("{r:اتفضل يا باشا، نوّرت|اتفضلي يا هانم، نوّرتي}!"), same("يلا بينا، هيلا هوب!")],
};

/** What the driver says to the rival and to himself. */
export const DRIVER_LINES = { beat: "مش هتلحقني يا نجم!", climb: "أيوه بقى، خطوة لقدام!" };
export const RIVAL_LINES = { steal: "الزبون ده بتاعي يا نجم!", start: "الشارع ده بتاعي يا أسطى!" };
export const LOYAL = { man: "لأ، أنا مستني الأسطى!", woman: "لأ، أنا مستنية الأسطى!" };

/** "المعلم" is called "يا معلم". */
export const callName = (name: string) => (/^ال.{3}/.test(name) ? name.slice(2) : name);

export const gendered = (text: string, driver: RiderVoice, rider: RiderVoice) =>
  text.replace(/\{([dr]):([^|}]*)\|([^}]*)\}/g, (_, who: string, man: string, woman: string) => ((who === "d" ? driver : rider) === "woman" ? woman : man));
const fill = (text: string, name: string) => text.replace("{name}", callName(name)).replace("{Name}", name);

export function pickDialogue(kind: TalkKind, playerName: string, seed: number, driver: RiderVoice = "man", rider: RiderVoice = "man") {
  const at = Math.abs(Math.trunc(seed));
  const say = (line: Line) => ({ text: fill(gendered(line.text, driver, rider), playerName), said: gendered(line.said, driver, rider) });
  const asked = kind === "thrill" ? THRILL[at % 3]! : kind === "fear" ? FEAR[at % 3]! : null;
  const reply = say(REPLIES[kind][at % REPLIES[kind].length]!);
  return { rider: asked ? say(asked) : null, driver: { text: `${playerName}: ${reply.text}`, said: reply.said } };
}

/** Young and hurried riders love a weave, calm ones hate it, and the rest go by how the trip feels so far. */
export const swerveMood = (type: RiderType, mood: number): "thrill" | "fear" => (type === "hurry" || (type === "normal" && mood >= 60) ? "thrill" : "fear");

export const THRILL_TIP = 4;
export const THRILL_TIP_MAX = 20;

const BOTH = ["man", "woman"] as const;
/** Every recorded line with the voice that says it, for the recording script and the test. */
export const SPOKEN: Array<{ voice: "man" | "woman"; text: string }> = [
  ...BOTH.flatMap((driver) => BOTH.flatMap((rider) => [
    ...[...THRILL, ...FEAR].map((line) => ({ voice: rider, text: gendered(line.said, driver, rider) })),
    ...Object.values(REPLIES).flat().map((line) => ({ voice: driver, text: gendered(line.said, driver, rider) })),
  ])),
  ...BOTH.flatMap((voice) => [...Object.values(DRIVER_LINES), LOYAL[voice]].map((text) => ({ voice, text }))),
  ...Object.values(RIVAL_LINES).map((text) => ({ voice: "man" as const, text })),
];
