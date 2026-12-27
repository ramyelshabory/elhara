export const STAGE_GOALS = [400, 1200, 3000, 6000];

export const TUK_LADDER = [
  { id: "tuk-balad", name: "توك البلد", price: 0 },
  { id: "tuk-night", name: "توك ليلي", price: 300 },
  { id: "tuk-gold", name: "توك ذهبي", price: 900 },
  { id: "tuk-race", name: "توك سباق", price: 2200 },
] as const;

export function stageFor(wallet: number) {
  const index = STAGE_GOALS.findIndex((goal) => wallet < goal);
  if (index === -1) return { level: STAGE_GOALS.length, goal: STAGE_GOALS[STAGE_GOALS.length - 1]!, done: true };
  return { level: index + 1, goal: STAGE_GOALS[index]!, done: false };
}

export function crossedStage(before: number, after: number) {
  return STAGE_GOALS.some((goal) => before < goal && after >= goal);
}
