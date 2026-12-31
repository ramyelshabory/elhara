/** The first ride of a new player, one small thing at a time. */

export type CoachStep = "gas" | "steer" | "seek" | "stop" | "board" | "ride" | "arrive" | "paid" | "done";

export type CoachView = {
  /** Metres a second, without direction. */
  speed: number;
  /** Seconds the wheel has been held to either side. */
  steered: number;
  /** Close enough to the rider, or to the place to get off, to start braking. */
  near: boolean;
  riding: boolean;
  boarding: boolean;
  drops: number;
  /** Seconds since this step came up. */
  held: number;
};

export const COACH_KEY = "hara-coach";
const PAID_SHOWN = 5;

/** What to teach now. Missing the rider or the stop goes one step back instead of failing. */
export function coachStep(step: CoachStep, see: CoachView): CoachStep {
  if (step === "done") return "done";
  if (step === "paid") return see.held >= PAID_SHOWN ? "done" : "paid";
  if (see.drops > 0) return "paid";
  if (see.boarding) return "board";
  if (see.riding) return see.near ? "arrive" : "ride";
  if (see.near) return "stop";
  if (step === "gas") return see.speed > 3 ? "steer" : "gas";
  if (step === "steer") return see.steered > 0.5 ? "seek" : "steer";
  return "seek";
}

/** The clocks wait while someone is still learning. */
export const coachHoldsClock = (step: CoachStep) => step !== "done" && step !== "paid";

type Lesson = { icon: string; title: string; touch: string; keys: string; press: "throttle" | "steer" | "brake" | "" };

export const LESSONS: Record<Exclude<CoachStep, "done">, Lesson> = {
  gas: { icon: "🛺", title: "يلا نتحرك", touch: "دوس على دواسة البنزين وسيبك دايس", keys: "دوس W أو السهم لفوق", press: "throttle" },
  steer: { icon: "↔️", title: "جرّب الدركسيون", touch: "لف بالسهمين يمين وشمال", keys: "لف بـ A و D أو بالسهمين", press: "steer" },
  seek: { icon: "🙋", title: "فيه زبون مستنيك", touch: "امشي ورا السهم اللي فوق التوك توك", keys: "امشي ورا السهم اللي فوق التوك توك", press: "throttle" },
  stop: { icon: "🛑", title: "اقف جنب الزبون", touch: "سيب البنزين ودوس فرامل لحد ما تقف", keys: "سيب البنزين ودوس S لحد ما تقف", press: "brake" },
  board: { icon: "🚶", title: "الزبون بيركب", touch: "استنى ثانية", keys: "استنى ثانية", press: "" },
  ride: { icon: "📍", title: "وصّله لمكانه", touch: "امشي ورا السهم. لو عدّيت المكان، الفرامل بترجّعك لورا", keys: "امشي ورا السهم. لو عدّيت المكان، S بترجّعك لورا", press: "throttle" },
  arrive: { icon: "🛑", title: "وصلنا", touch: "افرمل واقف على العلامة عشان ينزل", keys: "دوس S واقف على العلامة عشان ينزل", press: "brake" },
  paid: { icon: "💰", title: "مبروك أول أجرة!", touch: "كده عرفت الشغل. الوردية بدأت، يلا على اللي بعده", keys: "كده عرفت الشغل. الوردية بدأت، يلا على اللي بعده", press: "" },
};

const ORDER: CoachStep[] = ["gas", "steer", "seek", "stop", "ride", "arrive"];
/** How far along the lesson is, from 0 to 1. */
export function coachShare(step: CoachStep) {
  if (step === "paid" || step === "done") return 1;
  return ORDER.indexOf(step === "board" ? "ride" : step) / ORDER.length;
}

/** How much of the menu is open: only play, then the rides, then everything. */
export type MenuStage = 0 | 1 | 2;
export const FULL_MENU_AT = 5;
export function menuStage(deliveries: number, earned: number): MenuStage {
  if (deliveries >= FULL_MENU_AT || earned >= 400) return 2;
  return deliveries > 0 || earned > 0 ? 1 : 0;
}
