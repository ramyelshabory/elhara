/** The stitch counter: every close pass at speed is worth more than the one before, until something is hit. */
const STEPS = [1, 2, 3, 5] as const;
const BASE = 3;

export type Stitch = { count: number; bonus: number };
export const newStitch = (): Stitch => ({ count: 0, bonus: 0 });
/** What the counter shows after this many passes in a row. */
export const stitchTimes = (count: number) => STEPS[Math.min(Math.max(0, count), STEPS.length - 1)]!;

export function passClose(state: Stitch): { state: Stitch; pay: number; times: number } {
  const count = state.count + 1;
  const times = stitchTimes(count);
  const pay = BASE * times;
  return { state: { count, bonus: state.bonus + pay }, pay, times };
}
