/** The phone may take the graphics away for a moment, to give them to another app. */
export function mountPictureGuard(host: HTMLElement, canvas: HTMLCanvasElement, on: { lost: () => void; back: () => void }) {
  const box = document.createElement("div");
  box.className = "quit-sheet is-hidden";
  box.setAttribute("role", "alert");
  host.append(box);
  let timer = 0;
  const lost = () => {
    on.lost();
    box.innerHTML = "<div><b>لحظة واحدة</b><p>الموبايل وقّف الصورة وبنرجّعها. فلوسك محفوظة.</p></div>";
    box.classList.remove("is-hidden");
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      box.innerHTML = "<div><b>الصورة ماردتش</b><p>افتح اللعبة من جديد، وفلوسك ومراحلك زي ما هي.</p><button type='button' class='stay'>افتح من جديد</button></div>";
      box.querySelector("button")!.addEventListener("click", () => location.reload());
    }, 5000);
  };
  const back = () => {
    clearTimeout(timer);
    on.back();
    box.classList.add("is-hidden");
  };
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", back);
  return {
    dispose: () => {
      clearTimeout(timer);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", back);
      box.remove();
    },
  };
}
