/** The game is played with the phone on its side. The Android app turns by itself; a browser needs one tap first. */
export function mountLandscape(host: HTMLElement, upright: () => void) {
  const inApp = "KefahApp" in window;
  const finger = window.matchMedia("(pointer: coarse)").matches;
  const portrait = window.matchMedia("(orientation: portrait)");
  const gate = document.createElement("div");
  gate.className = "turn is-hidden";
  gate.setAttribute("role", "dialog");
  gate.setAttribute("aria-label", "لف الموبايل بالعرض");
  gate.innerHTML =
    "<button type='button' class='turn-go'><i aria-hidden='true'></i><b>الكفاحتي بتتلعب بالعرض</b><span>دوس هنا واحنا نلف الشاشة</span></button>" +
    "<button type='button' class='turn-skip'>كمّل بالطول</button>";
  host.append(gate);
  let skipped = inApp || !finger;

  const paint = () => {
    const show = !skipped && portrait.matches;
    if (show && gate.classList.contains("is-hidden")) upright();
    gate.classList.toggle("is-hidden", !show);
  };

  /** Fullscreen has to come first: browsers turn the screen only inside it. Safari on iPhone does neither. */
  const goWide = async () => {
    if (inApp || !finger) return;
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: "hide" });
      await (screen.orientation as ScreenOrientation & { lock(to: string): Promise<void> }).lock("landscape");
    } catch {
      if (portrait.matches) gate.querySelector("span")!.textContent = "لف الموبايل بإيدك، ولو الشاشة ما لفّتش شغّل الدوران التلقائي";
    }
  };
  gate.querySelector(".turn-go")!.addEventListener("click", () => void goWide());
  gate.querySelector(".turn-skip")!.addEventListener("click", () => {
    skipped = true;
    paint();
  });
  portrait.addEventListener("change", paint);
  paint();
  return {
    /** Called on play: a phone already on its side still gains the whole screen. */
    play: () => {
      if (!portrait.matches) void goWide();
    },
    dispose: () => portrait.removeEventListener("change", paint),
  };
}
