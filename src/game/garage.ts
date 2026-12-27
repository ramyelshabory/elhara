export const STAGE_GOALS = [150, 320, 600, 1000];

export const TUK_LADDER = [
  { id: "tuk-balad", name: "توك البلد", price: 0 },
  { id: "tuk-night", name: "توك ليلي", price: 150 },
  { id: "tuk-gold", name: "توك ذهبي", price: 320 },
  { id: "tuk-race", name: "توك سباق", price: 600 },
] as const;

export function stageFor(wallet: number) {
  const index = STAGE_GOALS.findIndex((goal) => wallet < goal);
  if (index === -1) return { level: STAGE_GOALS.length, goal: STAGE_GOALS[STAGE_GOALS.length - 1]!, done: true };
  return { level: index + 1, goal: STAGE_GOALS[index]!, done: false };
}

export function crossedStage(before: number, after: number) {
  return STAGE_GOALS.some((goal) => before < goal && after >= goal);
}
