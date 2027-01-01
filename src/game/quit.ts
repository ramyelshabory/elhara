/** Closing the game on purpose. The Android app closes itself; a browser page can only go quiet and say goodbye. */
type Shell = { quit?: () => void };

export function mountQuit(host: HTMLElement, on: { leave: () => void; sleep: () => void }) {
  const shell = (window as unknown as { KefahApp?: Shell }).KefahApp;
  const box = document.createElement("div");
  box.className = "quit-sheet is-hidden";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "قفل اللعبة");
  host.append(box);

  const close = () => box.classList.add("is-hidden");

  const goodbye = () => {
    on.sleep();
    box.classList.add("is-bye");
    box.innerHTML = "<div><b>مع السلامة يا أسطى!</b><p>اللعبة اتقفلت وكل حاجة محفوظة. تقدر تقفل الصفحة دلوقتي.</p><button type='button' class='stay'>ارجع العب</button></div>";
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
    // Works only where the browser lets a page close itself, such as the game added to the home screen.
    window.close();
    window.setTimeout(goodbye, 250);
  };

  return {
    /** Asks first. `driving` is true in the middle of a shift, which does not wait for the player. */
    ask(driving: boolean) {
      box.innerHTML =
        `<div><b>تقفل اللعبة؟</b><p>${driving ? "الوردية دي هتنتهي هنا. فلوسك ومراحلك محفوظة." : "فلوسك ومراحلك محفوظة."}</p>` +
        "<button type='button' class='stay'>لا، كمّل لعب</button><button type='button' class='leave'>اقفل اللعبة</button></div>";
      box.classList.remove("is-hidden");
      const stay = box.querySelector<HTMLButtonElement>(".stay")!;
      stay.addEventListener("click", close);
      box.querySelector(".leave")!.addEventListener("click", () => void quit());
      stay.focus();
    },
    /** The phone's back button closes the question. False when it was not open. */
    back() {
      if (box.classList.contains("is-hidden") || box.classList.contains("is-bye")) return false;
      close();
      return true;
    },
  };
}
