import { HORNS, type HornId } from "./horns.ts";
import { BOX_RACK } from "./look.ts";
import { arabic } from "./service-menu.ts";
import { linesPiece } from "./voice-board.ts";

const PIECES = [
  ["lines", "الجمل"],
  ["horn", "الكلاكس"],
  ["box", "الصندوق"],
  ["shift", "الوردية"],
] as const;

/** «لوحتي»: what makes the game the player's own. */
export const boardPage = () =>
  "<div data-body='board'>" +
  `<div class='set-parts'>${PIECES.map(([id, name]) => `<button type='button' data-open='${id}' aria-pressed='false'>${name}</button>`).join("")}<button type='button' class='photo-key' data-act='photo'>📷 صوّر</button></div>` +
  linesPiece() +
  "<div data-piece='horn'><div class='choices'></div><p class='hint' role='status'></p></div>" +
  "<div data-piece='box'><p class='label'>لون الصندوق والقفص</p><div class='box-rack'></div><p class='hint' role='status'></p></div>" +
  "<div data-piece='shift'><p class='label'>طول الوردية</p><div class='choices minutes' id='board-minutes'></div><p class='hint'>الهدف والبونص بيتغيروا مع الوقت</p></div>" +
  "</div>";

type Own = {
  horn: () => { worn: string; owned: readonly string[] };
  /** Puts on a horn that was bought. */
  wear: (id: "" | HornId) => void;
  hear: (id: "" | HornId) => void;
  shop: () => void;
  box: () => { color: number | undefined; original: number; trike: boolean };
  paintBox: (color: number | undefined) => void;
  /** Called when another piece is opened. */
  moved: () => void;
};

export function mountBoard(menu: HTMLElement, own: Own) {
  const page = menu.querySelector<HTMLElement>("[data-body='board']")!;
  const piece = (id: string) => page.querySelector<HTMLElement>(`[data-piece='${id}']`)!;
  const hornBox = piece("horn").querySelector<HTMLElement>(".choices")!;
  const hornNote = piece("horn").querySelector<HTMLElement>("[role='status']")!;
  const rack = piece("box").querySelector<HTMLElement>(".box-rack")!;
  const boxNote = piece("box").querySelector<HTMLElement>("[role='status']")!;

  const paint = (heard = "") => {
    const { worn, owned } = own.horn();
    hornBox.innerHTML = HORNS.map((item) => {
      const have = !item.id || owned.includes(item.id);
      return `<button type='button' class='choice${worn === item.id ? " selected" : ""}' aria-pressed='${worn === item.id}' data-horn='${item.id}'><b>${item.name}</b><small>${worn === item.id ? "متركّب" : have ? "عندك" : `${arabic(item.price)} ج`}</small></button>`;
    }).join("");
    const wanted = HORNS.find((item) => item.id === heard && item.id && !owned.includes(item.id));
    hornNote.innerHTML = wanted ? `«${wanted.name}» بـ ${arabic(wanted.price)} ج <button type='button' class='to-shop'>اشتريه من الجراج</button>` : "دوس على أي كلاكس تسمعه";
    hornNote.querySelector("button")?.addEventListener("click", own.shop);
    hornBox.querySelectorAll<HTMLElement>("[data-horn]").forEach((el) =>
      el.addEventListener("click", () => {
        const id = el.dataset.horn as "" | HornId;
        if (!id || owned.includes(id)) own.wear(id);
        own.hear(id);
        paint(id);
      }),
    );
    const { color, original, trike } = own.box();
    rack.innerHTML = [{ color: original, name: "الأصلي" }, ...BOX_RACK]
      .map((item, i) => {
        const on = i ? color === item.color : color === undefined;
        return `<button type='button' class='${on ? "selected" : ""}' aria-pressed='${on}' data-box-color='${i ? item.color : ""}'><i style='background:#${item.color.toString(16).padStart(6, "0")}'></i><span>${item.name}</span></button>`;
      })
      .join("");
    boxNote.textContent = trike ? "اللون بيتغير على التروسيكل اللي قدامك" : "اللون ده للتروسيكل، اختاره من «المركبة» عشان تشوفه";
    rack.querySelectorAll<HTMLElement>("[data-box-color]").forEach((el) =>
      el.addEventListener("click", () => {
        own.paintBox(el.dataset.boxColor ? Number(el.dataset.boxColor) : undefined);
        paint();
      }),
    );
  };
  const open = (id: string) => {
    own.moved();
    page.querySelectorAll<HTMLElement>("[data-open]").forEach((el) => {
      el.classList.toggle("selected", el.dataset.open === id);
      el.setAttribute("aria-pressed", String(el.dataset.open === id));
    });
    page.querySelectorAll<HTMLElement>("[data-piece]").forEach((el) => el.classList.toggle("is-hidden", el.dataset.piece !== id));
    paint();
  };
  page.querySelectorAll<HTMLElement>("[data-open]").forEach((el) => el.addEventListener("click", () => open(el.dataset.open!)));
  open("lines");
  return { paint };
}
