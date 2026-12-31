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

  // --- One button, always in the same corner, in and out of the whole screen.
  type Shell = { full?: (on: boolean) => void };
  const shell = (window as unknown as { KefahApp?: Shell }).KefahApp;
  let appFull = true;
  const isFull = () => (inApp ? appFull : !!document.fullscreenElement);
  const key = document.createElement("button");
  key.type = "button";
  key.className = "full-key";
  key.innerHTML = "<svg viewBox='0 0 24 24' aria-hidden='true'><path/></svg>";
  // An iPhone browser has no such mode, so there is nothing to offer there.
  key.classList.toggle("is-hidden", inApp ? !shell?.full : !document.fullscreenEnabled);
  host.append(key);
  const paintKey = () => {
    const full = isFull();
    key.setAttribute("aria-label", full ? "اخرج من ملء الشاشة" : "املا الشاشة");
    key.querySelector("path")!.setAttribute("d", full ? "M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6" : "M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6");
  };
  const leaveFull = async () => {
    // Leaving on purpose is not the same as falling out of it: the turn screen stays away.
    skipped = true;
    try {
      screen.orientation.unlock();
    } catch {
      /* nothing was locked */
    }
    try {
      await document.exitFullscreen();
    } catch {
      /* already out */
    }
  };
  key.addEventListener("click", () => {
    key.blur();
    if (inApp) {
      appFull = !appFull;
      shell?.full?.(appFull);
      paintKey();
    } else if (isFull()) void leaveFull();
    else {
      skipped = !finger;
      void goWide();
    }
  });
  document.addEventListener("fullscreenchange", paintKey);
  paintKey();

  const paint = () => {
    const show = !skipped && portrait.matches;
    if (show && gate.classList.contains("is-hidden")) upright();
    gate.classList.toggle("is-hidden", !show);
  };

  /** Fullscreen has to come first: browsers turn the screen only inside it. Safari on iPhone does neither. */
  const goWide = async () => {
    if (inApp) return;
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: "hide" });
      if (!finger) return;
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
      // Whoever left the whole screen by hand is not put back into it.
      if (finger && !skipped && !portrait.matches) void goWide();
    },
    dispose: () => {
      portrait.removeEventListener("change", paint);
      document.removeEventListener("fullscreenchange", paintKey);
    },
  };
}
