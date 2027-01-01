import { ANGLES, MOODS, frameOn, type AngleId, type MoodId } from "./photo.ts";

/** What the Android app does for pictures. In a browser the page does it alone. */
type Shell = { sharePicture?: (base64: string, words: string) => void; savePicture?: (base64: string) => boolean };
const FILE = "elkafa7ty.jpg";
const WORDS = "بكافح على الأسفلت في لعبة «الكفاحتي». وريني مركبتك!";

const base64 = (blob: Blob) =>
  new Promise<string>((done, fail) => {
    const reader = new FileReader();
    reader.onload = () => done(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => fail(reader.error);
    reader.readAsDataURL(blob);
  });

/** The camera of the street: three angles, three moods, and a turn of the finger. */
export function mountPhoto(host: HTMLElement, on: { look: (angle: AngleId, mood: MoodId) => void; turn: (by: number) => void; shoot: () => Promise<Blob | null>; close: () => void }) {
  const shell = (window as unknown as { KefahApp?: Shell }).KefahApp;
  const box = document.createElement("div");
  box.className = "photo-sheet is-hidden";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "صوّر مركبتك");
  const row = (kind: string, name: string, list: ReadonlyArray<{ id: string; name: string }>) =>
    `<p class='label'>${name}</p><div class='photo-row'>${list.map((item) => `<button type='button' data-${kind}='${item.id}'>${item.name}</button>`).join("")}</div>`;
  box.innerHTML =
    "<div class='photo-frame'><img alt='صورة مركبتك' class='is-hidden'></div>" +
    "<div class='photo-keys'><button type='button' class='photo-close'>رجوع</button>" +
    `<div data-step='set'>${row("angle", "الزاوية", ANGLES)}${row("mood", "الجو", MOODS)}<p class='hint'>لفّ المركبة بصباعك</p><button type='button' class='photo-go' data-do='shoot'>صوّر</button></div>` +
    "<div data-step='done' class='is-hidden'><p class='label'>الصورة جاهزة</p><button type='button' class='photo-go' data-do='share'>شاركها</button><button type='button' data-do='save'>احفظها على الموبايل</button><button type='button' data-do='again'>صوّر تاني</button><p class='hint' role='status'></p></div>" +
    "</div>";
  host.append(box);
  const frame = box.querySelector<HTMLElement>(".photo-frame")!;
  const picture = box.querySelector("img")!;
  const status = box.querySelector("[role='status']")!;
  const key = (name: string) => box.querySelector<HTMLButtonElement>(`[data-do='${name}']`)!;
  let angle: AngleId = "hero";
  let mood: MoodId = "gold";
  let shot: Blob | null = null;
  let address = "";

  const step = (name: "set" | "done") => {
    for (const el of box.querySelectorAll<HTMLElement>("[data-step]")) el.classList.toggle("is-hidden", el.dataset.step !== name);
    picture.classList.toggle("is-hidden", name !== "done");
    if (name === "set") {
      shot = null;
      if (address) URL.revokeObjectURL(address);
      address = "";
      picture.removeAttribute("src");
    }
    status.textContent = "";
  };
  const look = () => {
    for (const el of box.querySelectorAll<HTMLElement>("[data-angle], [data-mood]")) {
      const picked = el.dataset.angle === angle || el.dataset.mood === mood;
      el.classList.toggle("selected", picked);
      el.setAttribute("aria-pressed", String(picked));
    }
    frame.dataset.mood = mood;
    on.look(angle, mood);
  };
  const fit = () => {
    const at = frameOn(host.clientWidth || innerWidth, host.clientHeight || innerHeight);
    Object.assign(frame.style, { left: `${at.x}px`, top: `${at.y}px`, width: `${at.w}px`, height: `${at.h}px` });
  };
  const close = () => {
    step("set");
    box.classList.add("is-hidden");
    on.close();
  };

  box.querySelectorAll<HTMLElement>("[data-angle]").forEach((el) => el.addEventListener("click", () => ((angle = el.dataset.angle as AngleId), look())));
  box.querySelectorAll<HTMLElement>("[data-mood]").forEach((el) => el.addEventListener("click", () => ((mood = el.dataset.mood as MoodId), look())));
  let from: number | null = null;
  frame.addEventListener("pointerdown", (event) => {
    from = event.clientX;
    frame.setPointerCapture(event.pointerId);
  });
  frame.addEventListener("pointermove", (event) => {
    if (from === null || shot) return;
    on.turn((event.clientX - from) * 0.011);
    from = event.clientX;
  });
  for (const over of ["pointerup", "pointercancel"]) frame.addEventListener(over, () => (from = null));

  key("shoot").addEventListener("click", async () => {
    key("shoot").disabled = true;
    shot = await on.shoot().catch(() => null);
    key("shoot").disabled = false;
    if (!shot || box.classList.contains("is-hidden")) return;
    const made = shot;
    step("done");
    address = URL.createObjectURL(made);
    picture.src = address;
  });
  const file = () => new File([shot!], FILE, { type: "image/jpeg" });
  const canSend = () => !!navigator.canShare && navigator.canShare({ files: [new File([""], FILE, { type: "image/jpeg" })] });
  key("share").classList.toggle("is-hidden", !shell?.sharePicture && !canSend());
  key("save").classList.toggle("is-hidden", !!shell && !shell.savePicture);
  key("share").addEventListener("click", async () => {
    if (!shot) return;
    try {
      if (shell?.sharePicture) shell.sharePicture(await base64(shot), WORDS);
      else await navigator.share({ files: [file()], text: WORDS });
    } catch {
      /* the player changed their mind */
    }
  });
  key("save").addEventListener("click", async () => {
    if (!shot) return;
    if (shell?.savePicture) {
      status.textContent = shell.savePicture(await base64(shot)) ? "اتحفظت في الصور" : "الموبايل ده مابيسمحش بالحفظ، شاركها لنفسك";
      return;
    }
    const link = document.createElement("a");
    link.href = address;
    link.download = FILE;
    link.click();
    status.textContent = "نزلت في التنزيلات";
  });
  key("again").addEventListener("click", () => step("set"));
  box.querySelector(".photo-close")!.addEventListener("click", close);

  return {
    open() {
      fit();
      step("set");
      box.classList.remove("is-hidden");
      look();
    },
    fit,
    /** The phone's back button. False when the camera is not open. */
    back() {
      if (box.classList.contains("is-hidden")) return false;
      if (shot) step("set");
      else close();
      return true;
    },
  };
}
