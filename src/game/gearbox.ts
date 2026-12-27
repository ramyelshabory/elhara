export const GEAR_COUNT = 5;

/** Speed where this gear pulls hardest. Gear 1 is the crawl, gear 5 is the top. */
export function gearSweet(gear: number) {
  const g = Math.max(1, Math.min(GEAR_COUNT, Math.round(gear)));
  return 3.2 + (g - 1) * 4.1;
}

/** How hard the engine pulls. Wrong gear bogs the car down. */
export function gearFactor(speed: number, gear: number) {
  const delta = Math.abs(Math.abs(speed) - gearSweet(gear));
  return Math.max(0.22, Math.min(1.12, 1.12 - delta / 7.5));
}

/** A manual gear will not rev past its own band. */
export function gearCap(gear: number, max: number) {
  return Math.min(max, gearSweet(gear) + 3.4);
}

export function autoGear(speed: number) {
  const v = Math.abs(speed);
  let gear = 1;
  for (let g = 1; g <= GEAR_COUNT; g++) {
    if (v >= gearSweet(g) - 1.2) gear = g;
  }
  return gear;
}

export function shiftGear(gear: number, dir: number) {
  return Math.max(1, Math.min(GEAR_COUNT, gear + dir));
}
