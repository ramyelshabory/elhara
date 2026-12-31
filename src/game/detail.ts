/** How finely the street is drawn. The game listens to the phone and settles on what it can carry. */
export type DetailStep = { ratio: number; people: number; view: number };

/** From the lightest to the finest. `ratio` is pixels per point, `view` is how much of the road's length is drawn. */
export const DETAIL: readonly DetailStep[] = [
  { ratio: 0.6, people: 4, view: 0.62 },
  { ratio: 0.8, people: 6, view: 0.8 },
  { ratio: 1, people: 8, view: 1 },
  { ratio: 1.35, people: 10, view: 1 },
  { ratio: 1.7, people: 12, view: 1 },
  { ratio: 2, people: 14, view: 1 },
];

/** Where a device starts before anything is known about it. */
export const DETAIL_START = { low: 2, medium: 3, high: 4 } as const;
export const DETAIL_KEY = "hara-detail";
/** Seconds of driving behind each decision. */
export const DETAIL_LOOK = 2.5;

export type Detail = {
  level: number;
  /** A step that proved too heavy is not tried again until the game is opened anew. */
  top: number;
  /** Good looks in a row. */
  good: number;
};

export const newDetail = (level: number): Detail => ({ level: clampLevel(level), top: DETAIL.length - 1, good: 0 });
const clampLevel = (level: number) => Math.max(0, Math.min(DETAIL.length - 1, Math.round(Number.isFinite(level) ? level : 2)));

/** Below 28 frames something has to go. Finer than the plain picture is kept only while it stays really smooth. */
export function tuneDetail(now: Detail, fps: number): Detail {
  const need = now.level > 2 ? 45 : 28;
  if (fps < need && now.level > 0) {
    const level = clampLevel(now.level - (fps < 18 ? 2 : 1));
    return { level, top: level, good: 0 };
  }
  if (fps < 54) return { ...now, good: 0 };
  const good = now.good + 1;
  return good >= 3 && now.level < now.top ? { ...now, level: now.level + 1, good: 0 } : { ...now, good };
}
