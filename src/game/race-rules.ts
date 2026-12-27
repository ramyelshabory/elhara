export type RivalProgress = { along: number; done?: boolean };
export type AiLevel = "easy" | "normal" | "hard";

/** Finished rivals stay ahead even if a looped track wraps their distance. */
export function racePlace(meAlong: number, rivals: RivalProgress[], margin = 0) {
  const ahead = rivals.filter((rival) => rival.done || rival.along > meAlong + margin).length;
  return ahead + 1;
}

export function bestStorageKey(trackId: string, laps: number, variantId: string) {
  return `hara-race-best-${trackId}-l${laps}-${variantId}`;
}

/** Rivals pace the player's car, so a clean driver can win on every shape. */
export function rivalCruise(playerMax: number, level: AiLevel, index: number) {
  const factor = level === "easy" ? 0.78 : level === "hard" ? 0.99 : 0.91;
  const spread = 0.97 + (index % 5) * 0.008;
  return playerMax * factor * spread;
}

/** Rivals left behind push harder, so the race stays close. `behind` is in meters. */
export function chaseBoost(behind: number, level: AiLevel) {
  if (behind < 6) return 1;
  const most = level === "easy" ? 0.02 : level === "hard" ? 0.09 : 0.05;
  return 1 + Math.min(most, (behind - 6) * 0.004);
}

export type Persona = {
  name: string;
  grip: number;
  swerve: number;
  block: number;
  burst: number;
};

export const PERSONAS: Persona[] = [
  { name: "حمادة المتهور", grip: 2.15, swerve: 1.15, block: 0.6, burst: 1.08 },
  { name: "أم علي الحذرة", grip: 3.5, swerve: 0.12, block: 0.92, burst: 0.98 },
  { name: "سمير الكلاكس", grip: 2.7, swerve: 0.75, block: 0.68, burst: 1.03 },
  { name: "نور على الخط", grip: 3.3, swerve: 0.05, block: 0.86, burst: 1 },
  { name: "شريف المتأخر", grip: 2.5, swerve: 0.4, block: 0.78, burst: 1.1 },
  { name: "حنان العريضة", grip: 2.35, swerve: 0.95, block: 0.64, burst: 1.01 },
  { name: "عبده بتاع القطط", grip: 3, swerve: 0.55, block: 0.8, burst: 1.04 },
];

export function personaAt(index: number) {
  return PERSONAS[index % PERSONAS.length]!;
}

export function nitroTop(max: number, boosting: boolean) {
  return boosting ? max * 1.22 : max;
}

