/** Closing the game on purpose. The Android app closes itself; a browser page can only go quiet and say goodbye. */
type Shell = { quit?: () => void };

type Watcher = EventTarget & { destroy: () => void };

/**
 * Hears the phone's back button in a browser. `step` goes one page back inside the game, and is false when there is none left.
 * A page may close itself only while it is the single entry in its history, so nothing is added there unless the browser offers no other way.
 */
export function mountBackKey(host: HTMLElement, step: () => boolean) {
  if ("KefahApp" in window) return { dispose: () => undefined };
  const Watch = (window as unknown as { CloseWatcher?: new () => Watcher }).CloseWatcher;
  const finger = window.matchMedia("(pointer: coarse)").matches;
  let watcher: Watcher | null = null;
  let spare = false;
  const arm = () => {
    if (Watch) {
      // On a computer this would be the Escape key, which the game reads by itself.
      if (watcher || !finger) return;
      watcher = new Watch();
      watcher.addEventListener("close", () => {
        watcher = null;
        if (step()) arm();
      });
    } else if (!spare) {
      spare = true;
      try {
        history.pushState({ kefah: 1 }, "");
      } catch {
        spare = false;
      }
    }
  };
  const onPop = () => {
    if (!spare) return;
    spare = false;
    if (step()) arm();
  };
  window.addEventListener("popstate", onPop);
  host.addEventListener("click", arm);
  return {
    dispose: () => {
      window.removeEventListener("popstate", onPop);
      host.removeEventListener("click", arm);
      watcher?.destroy();
      watcher = null;
    },
  };
}

export function mountQuit(host: HTMLElement, on: { leave: () => void; sleep: () => void }) {
  const shell = (window as unknown as { KefahApp?: Shell }).KefahApp;
  const box = document.createElement("div");
  box.className = "quit-sheet is-hidden";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "قفل اللعبة");
  host.append(box);

  const close = () => box.classList.add("is-hidden");

  /** One question with a safe answer first. */
  const confirm = (title: string, text: string, yes: string, act: () => void, no = "لا، سيبها") => {
    box.setAttribute("aria-label", title);
    box.innerHTML = `<div><b>${title}</b><p>${text}</p><button type='button' class='stay'>${no}</button><button type='button' class='leave'>${yes}</button></div>`;
    box.classList.remove("is-hidden");
    const stay = box.querySelector<HTMLButtonElement>(".stay")!;
    stay.addEventListener("click", close);
    box.querySelector(".leave")!.addEventListener("click", act);
    stay.focus();
  };

  const goodbye = () => {
    box.classList.add("is-bye");
    box.innerHTML = "<div><b>مع السلامة يا أسطى!</b><p>كل حاجة محفوظة واللعبة واقفة. المتصفح ده مش بيسمح لها تقفل نفسها، فاقفل الصفحة إنت.</p><button type='button' class='stay'>ارجع العب</button></div>";
    box.querySelector("button")!.addEventListener("click", () => location.reload());
  };

  const quit = async () => {
    on.leave();
    if (shell?.quit) {
      shell.quit();
      return;
    }
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
    } catch {
      /* already out */
    }
    on.sleep();
    window.close();
    // Still here: the game was opened from another page, so go back to that one.
    window.setTimeout(() => history.back(), 300);
    window.setTimeout(goodbye, 1100);
    window.addEventListener("pageshow", (event) => event.persisted && location.reload());
  };

  return {
    confirm,
    /** Asks first. `driving` is true in the middle of a shift, which does not wait for the player. */
    ask(driving: boolean) {
      confirm("تقفل اللعبة؟", driving ? "الوردية دي هتنتهي هنا. فلوسك ومراحلك محفوظة." : "فلوسك ومراحلك محفوظة.", "اقفل اللعبة", () => void quit(), "لا، كمّل لعب");
    },
    /** The phone's back button closes the question. False when it was not open. */
    back() {
      if (box.classList.contains("is-hidden") || box.classList.contains("is-bye")) return false;
      close();
      return true;
    },
  };
}
