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

export type TalkKind = "thrill" | "fear" | "question";
/** `said` is the recorded line. A name typed by the player can't be recorded, so the voice says "ya osta" instead. */
type Line = { text: string; said: string };

const THRILL: Line[] = [
  { text: "هاهاها! يا ابن اللعيبة يا {name}!", said: "يا ابن اللعيبة يا أسطى!" },
  { text: "الله عليك! كمان غرزة يا {name}، هاهاها!", said: "الله عليك! كمان غرزة يا أسطى!" },
  { text: "إيه الجمال ده يا {name}، سواق عالمي!", said: "إيه الجمال ده يا أسطى، سواق عالمي!" },
];
const FEAR: Line[] = [
  { text: "يا ساتر استر! هتموتنا يا {name}!", said: "يا ساتر استر! هتموتنا يا أسطى!" },
  { text: "بالراحة ربنا يباركلك يا {name}، أنا عندي عيال!", said: "بالراحة ربنا يباركلك يا أسطى، أنا عندي عيال!" },
  { text: "يا لهوي! امسك الدركسيون كويس يا {name}!", said: "يا لهوي! امسك الدركسيون كويس يا أسطى!" },
];
const REPLIES: Record<TalkKind, Line[]> = {
  thrill: [
    { text: "ده لسه التقيل جاي، استمتع بالرحلة!", said: "ده لسه التقيل جاي، استمتع بالرحلة!" },
    { text: "ملك الشارع يا باشا!", said: "ملك الشارع يا باشا!" },
  ],
  fear: [
    { text: "متخافش، معاك {Name}، إنت في أمان!", said: "متخافش، معاك الأسطى، إنت في أمان!" },
    { text: "حقك عليا، ههدّي السرعة حالاً!", said: "حقك عليا، ههدّي السرعة حالاً!" },
  ],
  question: [
    { text: "ثواني وهنكون هناك، الطريق سالك!", said: "ثواني وهنكون هناك، الطريق سالك!" },
    { text: "متقلقش، {Name} عارف كل اختصارات الحارة!", said: "متقلقش، أنا عارف كل اختصارات الحارة!" },
  ],
};

/** "المعلم" is called "يا معلم". */
export const callName = (name: string) => (/^ال.{3}/.test(name) ? name.slice(2) : name);

const fill = (text: string, name: string) => text.replace("{name}", callName(name)).replace("{Name}", name);

export function pickDialogue(kind: TalkKind, playerName: string, seed: number) {
  const at = Math.abs(Math.trunc(seed));
  const asked = kind === "question" ? null : (kind === "thrill" ? THRILL : FEAR)[at % 3]!;
  const reply = REPLIES[kind][at % REPLIES[kind].length]!;
  return {
    rider: asked ? { text: fill(asked.text, playerName), said: asked.said } : null,
    driver: { text: `${playerName}: ${fill(reply.text, playerName)}`, said: reply.said },
  };
}

/** Young and hurried riders love a weave, calm ones hate it, and the rest go by how the trip feels so far. */
export const swerveMood = (type: RiderType, mood: number): "thrill" | "fear" => (type === "hurry" || (type === "normal" && mood >= 60) ? "thrill" : "fear");

export const THRILL_TIP = 4;
export const THRILL_TIP_MAX = 20;

/** Every recorded line, for the recording script and the test. */
export const SPOKEN = {
  riders: [...THRILL, ...FEAR].map((line) => line.said),
  driver: Object.values(REPLIES).flat().map((line) => line.said),
};
