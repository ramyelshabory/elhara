/** Seconds on the clock the moment a customer sits down. */
export function fareClock(meters: number) {
  return Math.round(32 + Math.max(0, meters) * 0.18);
}

export function fuelUse(speed: number, dt: number) {
  return Math.abs(speed) * 0.09 * dt;
}

export function wearUse(speed: number, dt: number) {
  return Math.abs(speed) * 0.018 * dt;
}

export function repairCost(condition: number) {
  return Math.max(8, Math.round((100 - clampPct(condition)) * 0.4));
}

export function fuelCost(fuel: number) {
  return Math.max(6, Math.round((100 - clampPct(fuel)) * 0.25));
}

export function stageReward(level: number) {
  return 40 + Math.max(1, level) * 30;
}

/** How much of the tuk's pace is left. Empty tank or a wrecked body slows it down. */
export function driveFactor(fuel: number, condition: number) {
  const gas = fuel <= 0 ? 0.18 : fuel < 18 ? 0.6 : 1;
  const body = condition < 30 ? 0.62 : condition < 55 ? 0.84 : 1;
  return gas * body;
}

function clampPct(value: number) {
  return Math.max(0, Math.min(100, value));
}
