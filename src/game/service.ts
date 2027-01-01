/** Seconds on the clock the moment a customer sits down. */
export function fareClock(meters: number) {
  return Math.round(32 + Math.max(0, meters) * 0.18);
}

/** A full tank reaches its low mark after this many metres, and a sound vehicle its next repair: four or five trips. */
export const CARE_METERS = 700;
/** Below these it is time to stop at a station. */
export const FUEL_LOW = 22;
export const BODY_LOW = 42;

export function fuelUse(speed: number, dt: number) {
  return ((Math.abs(speed) * (100 - FUEL_LOW)) / CARE_METERS) * dt;
}

export function wearUse(speed: number, dt: number) {
  return ((Math.abs(speed) * (100 - BODY_LOW)) / CARE_METERS) * dt;
}

export function repairCost(condition: number) {
  return Math.max(4, Math.round((100 - clampPct(condition)) * 0.6));
}

export function fuelCost(fuel: number) {
  return Math.max(3, Math.round((100 - clampPct(fuel)) * 0.6));
}

export function stageReward(level: number) {
  return 40 + Math.max(1, level) * 30;
}

/** How much of the tuk's pace is left. Empty tank or a wrecked body slows it down. */
export function driveFactor(fuel: number, condition: number) {
  const gas = fuel <= 0 ? 0.42 : fuel < 18 ? 0.7 : 1;
  const body = condition < 25 ? 0.62 : condition < BODY_LOW ? 0.84 : 1;
  return gas * body;
}

function clampPct(value: number) {
  return Math.max(0, Math.min(100, value));
}

/** A loaded cargo trike is slow and a car is a little held back, so buying a faster tuk is worth it. */
export function jobPace(job: "tuk" | "car" | "suv" | "cargo" | "bus" | "micro" | "bicycle" | "scooter", loaded: boolean) {
  if (job === "bus" || job === "micro") return 1;
  if (job === "cargo") return loaded ? 0.68 : 0.82;
  if (job === "car") return 0.86;
  if (job === "suv") return 0.9;
  // Both are quick by nature. In traffic they keep close to the rest.
  if (job === "bicycle") return loaded ? 0.7 : 0.76;
  if (job === "scooter") return loaded ? 0.76 : 0.82;
  return 1;
}
