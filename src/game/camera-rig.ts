/** Two ways to film the drive, in meters from the vehicle: `back` and `side` from its middle, `up` from the road. The camera looks at `ahead` and `low`. */
export type Shot = { back: number; side: number; up: number; ahead: number; aside: number; low: number; view: number };

/** Over the roof and close: the vehicle is large at the bottom, and the road fills the rest of the screen. */
export function highShot(size: number, tall: boolean, speed: number): Shot {
  const fast = Math.min(1, Math.abs(speed) / 16);
  return { back: 3.1 * size + fast * 0.5, side: 0, up: 3.35 * size ** 0.6 + fast * 0.25, ahead: 6.2 + fast * 2.5, aside: 0, low: 0.35, view: tall ? 62 : 52 };
}

/** Seconds of one slow swing of the cinema camera. */
export const SWING = 13;
/** Low beside the back wheel, always on the open side of the road, breathing in and out. `side` runs from -1 to 1. */
export function cineShot(size: number, tall: boolean, side: number, time: number): Shot {
  const swing = Math.sin((time / SWING) * Math.PI * 2);
  const wide = (tall ? 0.8 : 1.55) * size ** 0.5;
  return { back: (2.75 + swing * 0.4) * size, side: side * (wide + swing * 0.25), up: (1.3 + 0.24 * Math.sin((time / SWING) * Math.PI * 4)) * size ** 0.5, ahead: 11, aside: side * wide * 0.5, low: 1.15, view: tall ? 66 : 58 };
}
/** The side with more road beside the vehicle. It changes only when the other one is clearly wider. */
export const openSide = (lateral: number, now: number) => (Math.abs(lateral) < 1.2 ? now : lateral > 0 ? -1 : 1);
