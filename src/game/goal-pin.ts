import { arabic } from "./service-menu.ts";

export type Goal = { x: number; z: number; icon: string; text: string; color: number };
/** Where on the screen the pin stands, in shares of its width and height. `edge` says the goal is out of view. */
export type PinSpot = { left: number; top: number; edge: "left" | "right" | null };

/** Room kept free for the bars at the top and the pedals at the bottom. */
const FRAME = { side: 0.13, top: 0.3, low: 0.62 };

/** Turns a projected point into a place for the pin. A goal behind the driver is shown at the side to turn to. */
export function placePin(ndcX: number, ndcY: number, behind: boolean): PinSpot {
  const x = behind ? -ndcX : ndcX;
  const out = behind || Math.abs(x) > 1 - FRAME.side * 2;
  if (out) return { left: x < 0 ? FRAME.side : 1 - FRAME.side, top: 0.42, edge: x < 0 ? "left" : "right" };
  return { left: 0.5 + x / 2, top: Math.min(FRAME.low, Math.max(FRAME.top, 0.5 - ndcY / 2)), edge: null };
}

/** The pin over the place to stop at. It is part of the screen, so no wall, sign or distance hides it. */
export function mountGoalPin(host: HTMLElement) {
  const pin = document.createElement("div");
  pin.className = "goal-pin is-hidden";
  pin.innerHTML = `<div><i></i><span></span><b></b></div><u></u>`;
  host.append(pin);
  const icon = pin.querySelector("i")!;
  const text = pin.querySelector("span")!;
  const far = pin.querySelector("b")!;
  let shown = "";
  return {
    hide() {
      pin.classList.add("is-hidden");
    },
    show(goal: Goal, spot: PinSpot, meters: number, width: number, height: number) {
      pin.classList.remove("is-hidden");
      const words = `${goal.icon}|${goal.text}|${meters}|${goal.color}|${spot.edge}`;
      if (words !== shown) {
        shown = words;
        icon.textContent = spot.edge === "left" ? "⬅" : spot.edge === "right" ? "➡" : goal.icon;
        text.textContent = goal.text;
        far.textContent = `${arabic(meters)} م`;
        pin.style.setProperty("--pin", `#${goal.color.toString(16).padStart(6, "0")}`);
        pin.classList.toggle("is-edge", spot.edge !== null);
        pin.classList.toggle("is-near", meters <= 25);
      }
      pin.style.transform = `translate(${Math.round(spot.left * width)}px, ${Math.round(spot.top * height)}px) translate(-50%, -100%)`;
    },
  };
}
