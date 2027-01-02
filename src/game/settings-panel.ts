import { CAMERAS, CAMERA_NAMES } from "./dashboard.ts";
import { FILTERS } from "./filter.ts";
import { TEMPOS } from "./tempo.ts";

const PARTS = [
  ["pic", "الصورة"],
  ["play", "اللعب"],
  ["sound", "الصوت"],
  ["phone", "الجهاز"],
] as const;

const key = (act: string, words = "") => `<button type='button' class='download' data-act='${act}'>${words}</button>`;
const choice = (data: string, name: string) => `<button type='button' class='choice' ${data}><b>${name}</b></button>`;

/** The settings page of the start screen, in four parts. The engine listens to the buttons by their `data-` names. */
export const settingsPage = () =>
  "<div data-body='set'>" +
  `<div class='set-parts'>${PARTS.map(([id, name]) => `<button type='button' data-part='${id}' aria-pressed='false'>${name}</button>`).join("")}</div>` +
  "<div data-set='pic'>" +
  "<div class='tune-row'><p>الجودة</p><div class='choices'>" +
  choice("data-gfx='auto'", "تلقائي") +
  choice("data-gfx='low'", "خفيفة") +
  choice("data-gfx='medium'", "وسط") +
  choice("data-gfx='high'", "عالية") +
  "</div></div>" +
  "<div class='tune-row'><p>الفلتر</p><div class='choices'>" +
  FILTERS.map((item) => choice(`data-filter='${item.id}'`, item.name)).join("") +
  "</div></div>" +
  "<div class='tune-row'><p>الكاميرا</p><div class='choices cams'>" +
  CAMERAS.map((id) => choice(`data-cam='${id}'`, CAMERA_NAMES[id])).join("") +
  "</div></div>" +
  "<p class='hint' data-k='tune-note' role='status'></p>" +
  key("cool") +
  key("bloom") +
  key("photo", "📷 صوّر مركبتك") +
  "</div>" +
  "<div data-set='sound'>" +
  "<button type='button' class='download' data-sound data-words></button>" +
  key("radio-start") +
  key("buzz") +
  "</div>" +
  "<div data-set='play'>" +
  "<p class='label'>🚗 سرعة العربيات <small>وكمان من زرار على الشاشة وأنت سايق</small></p>" +
  "<div class='choices tempo'>" +
  TEMPOS.map((item) => choice(`data-tempo='${item.id}'`, item.name)).join("") +
  "</div>" +
  "<p class='hint' data-k='tempo-note'></p>" +
  "<p class='label'>وقت اليوم</p>" +
  "<div class='choices'>" +
  choice("data-time='cycle'", "يوم كامل") +
  choice("data-time='day'", "نهار") +
  choice("data-time='sunset'", "غروب") +
  choice("data-time='night'", "ليل") +
  "</div>" +
  key("haggle") +
  key("ramadan") +
  key("lesson", "إعادة شرح اللعب") +
  "<p class='hint keys-hint'>W بنزين | S فرامل | A D دوران | Shift نيترو | فرامل وأنت لفّ تعمل انجراف</p>" +
  "</div>" +
  "<div data-set='phone'>" +
  key("perf", "عدّاد سرعة الرسم") +
  key("move", "💾 نقل التقدم") +
  key("notes", "تقارير الأعطال") +
  "<a class='download privacy' href='privacy.html' target='_blank' rel='noopener'>سياسة الخصوصية</a>" +
  key("reset", "رجوع الأصل") +
  "<p class='hint'>شخصيات: Quaternius · CC0 · الأصوات مُصنّعة: tiny-voca و Kokoro · Apache 2.0 · الكلاكسات: تسجيلات حقيقية · Freesound CC0 · الخطوط: Lalezar و Cairo · OFL</p>" +
  "</div>" +
  "</div>";

/** Opens one part at a time. */
export function mountSettings(menu: HTMLElement) {
  const box = menu.querySelector<HTMLElement>("[data-body='set']")!;
  const open = (part: string) => {
    box.querySelectorAll<HTMLElement>("[data-part]").forEach((el) => {
      el.classList.toggle("selected", el.dataset.part === part);
      el.setAttribute("aria-pressed", String(el.dataset.part === part));
    });
    box.querySelectorAll<HTMLElement>("[data-set]").forEach((el) => el.classList.toggle("is-hidden", el.dataset.set !== part));
  };
  box.querySelectorAll<HTMLElement>("[data-part]").forEach((el) => el.addEventListener("click", () => open(el.dataset.part!)));
  open("pic");
}
