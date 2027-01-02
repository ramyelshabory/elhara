/** The screens between «اختار بنفسك» and «العب», in order. */
export const STEPS = [
  { id: "ride", name: "المركبة" },
  { id: "who", name: "السواق" },
  { id: "road", name: "الطريق" },
  { id: "shift", name: "الوردية" },
  { id: "ready", name: "جاهز" },
] as const;
export type Step = (typeof STEPS)[number]["id"];
/** Pages off the path, each with a name over it and one way back. */
export const SIDE_PAGES: Record<string, string> = { jobs: "المهام", garage: "الجراج", set: "الإعدادات" };

/** Drivers and roads open after the first deliveries. */
export const stepsFor = (stage: number) => STEPS.filter((step) => stage > 1 || (step.id !== "who" && step.id !== "road"));
export const isStep = (page: string): page is Step => STEPS.some((step) => step.id === page);
/** One screen on, or one back. Before the first and off the path there is only the start. */
export function stepFrom(page: string, by: 1 | -1, stage: number): Step | "home" {
  const steps = stepsFor(stage);
  const at = steps.findIndex((step) => step.id === page);
  if (at < 0) return by > 0 && page === "home" ? steps[0]!.id : "home";
  return steps[Math.min(steps.length - 1, at + by)]?.id ?? "home";
}
/** A finger that went sideways on the picture. In Arabic the next thing comes from the left, so it is pulled to the right. */
export const swipeOf = (dx: number, dy: number): 1 | -1 | 0 => (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5 ? 0 : dx > 0 ? 1 : -1);
