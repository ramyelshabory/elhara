import type { Offer } from "./fare-rules.ts";

export type FrontKind = "shop" | "kitchen" | "door" | "bazaar";
export type Spot = { x: number; z: number };

/** One thing a person on foot does: go somewhere, or stand for a moment. `hold` is true with something in the hands. */
export type Step = { to?: Spot; wait?: number; hold: boolean; wave?: boolean; then?: "take" | "put" | "free" };

/** Pieces the driver carries one by one between the shop and the trike. */
export const PIECES = 2;
export const WALK_SPEED = 3.7;
/** Holding the gas makes everybody hurry. */
export const HURRY = 1.8;

/** The driver gets off, carries the goods over piece by piece, and gets back on. `from` is where the goods are now. */
export function carryPlan(seat: Spot, from: Spot[], to: Spot[]): Step[] {
  const steps: Step[] = [{ wait: 0.25, hold: false }];
  for (let i = 0; i < PIECES; i++) {
    for (const spot of from) steps.push({ to: spot, hold: false });
    steps.push({ wait: 0.22, hold: false, then: "take" });
    for (const spot of to) steps.push({ to: spot, hold: true });
    steps.push({ wait: 0.22, hold: true, then: "put" });
    // Back the same way, around the corner of the bed.
    if (i < PIECES - 1) for (const spot of to.slice(0, -1).reverse()) steps.push({ to: spot, hold: false });
  }
  for (const spot of to.slice(0, -1).reverse()) steps.push({ to: spot, hold: false });
  steps.push({ to: seat, hold: false }, { wait: 0.2, hold: false, then: "free" });
  return steps;
}

/** Someone comes out to the bicycle and goes back. They bring the food, or they take it. The rider is free at once after the handover. */
export function handPlan(home: Spot, bike: Spot, brings: boolean): Step[] {
  return [
    { to: bike, hold: brings },
    { wait: 0.45, hold: brings, then: brings ? "put" : "take" },
    { wait: 0.15, hold: !brings, then: "free" },
    { to: home, hold: !brings },
  ];
}

export function planSeconds(start: Spot, steps: Step[]) {
  let at = start;
  let total = 0;
  for (const step of steps) {
    total += step.wait ?? 0;
    if (step.to) {
      total += Math.hypot(step.to.x - at.x, step.to.z - at.z) / WALK_SPEED;
      at = step.to;
    }
  }
  return total;
}

/** Five stars for food that came in time and in one piece. */
export function orderStars(late: boolean, hits: number) {
  return Math.max(1, 5 - (late ? 2 : 0) - Math.min(2, hits));
}

export const pickFront = (offer: Offer): FrontKind => (offer.light ? "kitchen" : "shop");
export const dropFrontOf = (offer: Offer): FrontKind => (offer.light ? "door" : "shop");

/** What is said around a delivery. Every line is recorded. */
export const DELIVERY_LINES = {
  ready: { man: "الطلب جاهز يا كابتن!", woman: "الطلب جاهز يا كابتن!" },
  hot: { man: "خد بالك، الأكل سخن!", woman: "خد بالك، الأكل سخن!" },
  goods: { man: "البضاعة جاهزة يا أسطى!", woman: "البضاعة جاهزة يا أسطى!" },
  easy: { man: "شيل براحتك، المحل محلك!", woman: "شيل براحتك، المحل محلك!" },
  yummy: { man: "الأكل وصل سخن، تسلم إيدك!", woman: "الأكل وصل سخن، تسلم إيدك!" },
  cold: { man: "اتأخرت، الأكل برد!", woman: "اتأخرت، الأكل برد!" },
  here: { man: "حطها هنا يا أسطى، تسلم إيدك!", woman: "حطها هنا يا أسطى، تسلم إيدك!" },
  slow: { man: "اتأخرت، بس البضاعة سليمة!", woman: "اتأخرت، بس البضاعة سليمة!" },
} as const;
/** Shopkeepers are men, and the people of the restaurants and the homes are both. */
export const DELIVERY_SPOKEN = (Object.entries(DELIVERY_LINES) as Array<[keyof typeof DELIVERY_LINES, { man: string; woman: string }]>).flatMap(([id, line]) =>
  (["goods", "easy", "here", "slow"].includes(id) ? (["man"] as const) : (["man", "woman"] as const)).map((voice) => ({ voice, text: line[voice] })),
);
