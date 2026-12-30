import type { Perk } from "./fare-rules.ts";

export type RiderType = "hurry" | "calm" | "normal";
export type RideEvent = "nitro" | "brake" | "turn" | "hit" | "bump" | "smooth" | "slow" | "wait";

/** The deal a rider asks for already says what kind of ride they like. */
export function riderType(name: string, perk: Perk): RiderType {
  if (perk === "hurry" || perk === "drift") return "hurry";
  if (perk === "clean" || perk === "quiet" || name === "الحاج سيد") return "calm";
  return "normal";
}

const EFFECT: Record<RideEvent, Record<RiderType, number>> = {
  nitro: { hurry: 10, calm: -10, normal: -4 },
  brake: { hurry: -4, calm: -14, normal: -8 },
  turn: { hurry: 4, calm: -12, normal: -6 },
  hit: { hurry: -8, calm: -14, normal: -11 },
  bump: { hurry: -2, calm: -6, normal: -4 },
  smooth: { hurry: 1, calm: 7, normal: 5 },
  slow: { hurry: -6, calm: 0, normal: -1 },
  wait: { hurry: -7, calm: -3, normal: -4 },
};

export const MOOD_START = 70;

export function shiftMood(mood: number, type: RiderType, event: RideEvent) {
  return Math.max(0, Math.min(100, mood + EFFECT[event][type]));
}

export function moodFace(mood: number) {
  return mood >= 62 ? "😄" : mood >= 32 ? "😰" : "😡";
}

/** Extra money at the end. A happy rider adds up to a third, an angry one adds nothing. */
export function tipFor(pay: number, mood: number, fresh: boolean) {
  if (pay <= 0) return 0;
  const share = Math.max(0, (mood - 45) / 55) * 0.33;
  return Math.round(pay * share * (fresh ? 1.6 : 1)) + (fresh && mood >= 45 ? 3 : 0);
}

export const COMMENT_GAP = 6;
export const COMMENT_HOLD = 2.5;

export type RideSense = { braking: number; top: number; turning: number; smooth: number; slow: number; quietFor: Record<RideEvent, number> };

export function newSense(): RideSense {
  return { braking: 0, top: 0, turning: 0, smooth: 0, slow: 0, quietFor: { nitro: 0, brake: 0, turn: 0, hit: 0, bump: 0, smooth: 0, slow: 0, wait: 0 } };
}

/**
 * Turns driving into events. Everything is measured in meters and seconds,
 * so a slow phone and a fast one feel the same ride.
 */
export function senseRide(
  sense: RideSense,
  drive: { speed: number; steer: number; braking: boolean; boosting: boolean; drifting: boolean; stopping: boolean },
  dt: number,
): RideEvent[] {
  const events: RideEvent[] = [];
  const fire = (event: RideEvent, rest: number) => {
    if (sense.quietFor[event] > 0) return;
    sense.quietFor[event] = rest;
    events.push(event);
  };
  for (const key of Object.keys(sense.quietFor) as RideEvent[]) sense.quietFor[key] = Math.max(0, sense.quietFor[key] - dt);

  if (drive.boosting) fire("nitro", 3);

  if (drive.braking && drive.speed > 0) {
    if (sense.braking === 0) sense.top = drive.speed;
    sense.braking += dt;
    // Pulling up at the destination has to be allowed.
    if (!drive.stopping && sense.braking < 0.8 && sense.top - drive.speed > 5) fire("brake", 2.5);
  } else sense.braking = 0;

  sense.turning = Math.abs(drive.steer) > 0.6 && drive.speed > 7 ? sense.turning + dt : 0;
  if (sense.turning > 0.6 || drive.drifting) fire("turn", 3);

  const rough = drive.boosting || drive.drifting || sense.turning > 0.3 || events.length > 0;
  sense.smooth = rough ? 0 : drive.speed > 4 ? sense.smooth + dt : sense.smooth;
  if (sense.smooth > 7) {
    sense.smooth = 0;
    fire("smooth", 0);
  }
  sense.slow = drive.speed < 3 && !drive.stopping ? sense.slow + dt : 0;
  if (sense.slow > 4) {
    sense.slow = 0;
    fire("slow", 0);
  }
  return events;
}
