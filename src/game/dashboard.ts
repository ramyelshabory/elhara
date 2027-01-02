import { ICONS } from "./menu-icons.ts";
import { RADIO_NAMES, nextMode, type RadioMode } from "./radio.ts";
import { arabic } from "./service-menu.ts";

export const CAMERAS = ["chase", "high", "cine", "cabin", "close", "hood"] as const;
export type CameraMode = (typeof CAMERAS)[number];
export const CAMERA_NAMES: Record<CameraMode, string> = { chase: "خلفية", high: "من فوق", cine: "سينمائية", cabin: "من جوه", close: "قريبة", hood: "على الكبوت" };

export type DashState = { camera: CameraMode; radio: RadioMode; lights: boolean; map: boolean; rival: boolean };

/** The quick buttons and the shift target, drawn from one state and reporting each tap back. */
export function mountDashboard(hud: HTMLElement, state: DashState, changed: (what: keyof DashState, note: string) => void) {
  const bar = document.createElement("div");
  bar.className = "smart-dash";
  bar.innerHTML =
    `<div class="target-bar" role="img"><i><b data-k="t-fill"></b><u></u></i><small data-k="t-text"></small></div>` +
    `<div class="dash-tools">` +
    `<button type="button" class="board-key" data-act="board" aria-label="لوحتي">${ICONS.board}</button>` +
    `<button type="button" class="tempo-key" data-act="tempo">🚗</button>` +
    `<button type="button" data-d="camera">🎥</button>` +
    `<button type="button" data-d="radio">📻</button>` +
    `<button type="button" data-d="lights">💡</button>` +
    `<button type="button" data-d="map">🗺️</button>` +
    `<button type="button" class="rival-key" data-d="rival">😈</button>` +
    `</div>`;
  hud.append(bar);
  const target = bar.querySelector<HTMLElement>(".target-bar")!;
  const fill = bar.querySelector<HTMLElement>("[data-k='t-fill']")!;
  const text = bar.querySelector<HTMLElement>("[data-k='t-text']")!;
  const button = (key: keyof DashState) => bar.querySelector<HTMLButtonElement>(`[data-d='${key}']`)!;

  const paint = () => {
    button("camera").setAttribute("aria-label", `الكاميرا: ${CAMERA_NAMES[state.camera]}`);
    const radio = button("radio");
    radio.textContent = state.radio === "songs" ? "🎵" : "📻";
    radio.setAttribute("aria-label", `الراديو: ${RADIO_NAMES[state.radio]}`);
    radio.setAttribute("aria-pressed", String(state.radio !== "off"));
    for (const [key, name] of [["lights", "الكشافات"], ["map", "الخريطة"], ["rival", "المنافس الشرس"]] as const) {
      button(key).setAttribute("aria-label", name);
      button(key).setAttribute("aria-pressed", String(state[key]));
    }
  };
  const tap = (key: keyof DashState, act: () => string) =>
    button(key).addEventListener("click", (event) => {
      const note = act();
      // A focused button would take the space bar, which is the horn.
      (event.currentTarget as HTMLElement).blur();
      paint();
      changed(key, note);
    });
  tap("camera", () => {
    state.camera = CAMERAS[(CAMERAS.indexOf(state.camera) + 1) % CAMERAS.length]!;
    return `كاميرا ${CAMERA_NAMES[state.camera]}`;
  });
  tap("radio", () => {
    state.radio = nextMode(state.radio);
    return state.radio === "off" ? "الراديو مقفول" : `الراديو: ${RADIO_NAMES[state.radio]}`;
  });
  tap("lights", () => {
    state.lights = !state.lights;
    return state.lights ? "النور شغال" : "النور أوتوماتيك";
  });
  tap("map", () => {
    state.map = !state.map;
    return state.map ? "الخريطة ظهرت" : "الخريطة اختفت";
  });
  tap("rival", () => {
    state.rival = !state.rival;
    return state.rival ? "المنافس الشرس نازل الشارع" : "المنافس الشرس مشي";
  });
  paint();

  let shown = "";
  return {
    paint,
    updateTarget(earned: number, goal: number, paid: boolean) {
      const percent = Math.round((earned / Math.max(1, goal)) * 100);
      const words = `${paid ? "✓ بونص · " : "الهدف "}${arabic(earned)} / ${arabic(goal)} ج`;
      if (shown === words) return;
      shown = words;
      fill.style.width = `${Math.min(100, percent)}%`;
      target.classList.toggle("is-paid", paid);
      target.setAttribute("aria-label", `هدف الوردية ${arabic(percent)}٪`);
      text.textContent = words;
    },
    showTarget(show: boolean) {
      target.classList.toggle("is-hidden", !show);
    },
  };
}
