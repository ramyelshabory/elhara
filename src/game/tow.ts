import { BODY_LOW } from "./service.ts";

/** What the man with the truck says when he comes. */
export const TOW_SAID = "ولا يهمك يا أسطى، الونش وصل!";
/** Seconds of the shift it costs, so a full tank is always the better plan. */
export const TOW_TIME = 8;
/** What is in the can he brings. Enough to move, and never as good as a station. */
export const TOW_FUEL = 14;
export const TOW_BODY = 34;
const WRECKED = 6;

/** Nothing left to drive with. Then the help key shows. */
export function stranded(fuel: number, condition: number, pedals: boolean): "gas" | "fix" | null {
  if (!pedals && fuel <= 0) return "gas";
  return condition <= WRECKED ? "fix" : null;
}

export const towPrice = (meters: number) => Math.round(30 + Math.min(200, Math.abs(meters)) * 0.3);
/** Nobody is left in the street for an empty pocket: he takes what there is. */
export const towPays = (price: number, wallet: number) => Math.min(price, Math.max(0, Math.floor(wallet)));

/**
 * The closest bay, as meters from here: ahead is positive. With a rider on board the truck does not carry him past his own stop,
 * which lies `stop` meters ahead.
 */
export function nearestBay(along: number, marks: readonly number[], length: number, stop = Infinity): { index: number; gap: number } | null {
  let best: { index: number; gap: number } | null = null;
  marks.forEach((mark, index) => {
    const ahead = (((mark - along) % length) + length) % length;
    for (const gap of [ahead, ahead - length]) {
      if (gap > stop) continue;
      if (!best || Math.abs(gap) < Math.abs(best.gap)) best = { index, gap };
    }
  });
  return best;
}

export const afterTow = (fuel: number, condition: number) => ({ fuel: Math.max(fuel, TOW_FUEL), condition: Math.max(condition, Math.min(TOW_BODY, BODY_LOW)) });
