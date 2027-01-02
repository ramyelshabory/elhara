import { ICONS, menuPicture } from "./menu-icons.ts";
import { NAME_MAX, type RideAccountKey } from "./profile.ts";
import { STEPS } from "./menu-steps.ts";
import { settingsPage } from "./settings-panel.ts";

/** What each vehicle is called on its card. */
export const RIDE_TITLES: Record<RideAccountKey, string> = { tuk: "توك توك", cargo: "تروسيكل", bus: "أتوبيس", micro: "ميكروباص", car: "تاكسي", suv: "جيب SUV", scooter: "سكوتر", bicycle: "عجلة" };
const rideCard = ([id, name]: [string, string]) =>
  `<button type='button' class='choice${id === "tuk" ? " selected" : ""}' data-job='${id}'><img src='${menuPicture(`ride-${id}`)}' alt='' width='84' height='50'><b>${name}</b></button>`;
const sideKey = (id: "jobs" | "garage", name: string) => `<button type='button' data-page='${id}' aria-pressed='false'>${ICONS[id]}<span>${name}</span></button>`;
const time = (id: string, name: string) => `<button type='button' class='choice' data-time='${id}'><b>${name}</b></button>`;
const arrow = (by: 1 | -1, name: string) =>
  `<button type='button' class='turn-key' data-turn='${by}' aria-label='${name}'><svg viewBox='0 0 24 24' aria-hidden='true'><path d='${by > 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}'/></svg></button>`;

/** The start screen, before the engine fills it and listens to it. */
export function buildHome() {
  const menu = document.createElement("div");
  menu.className = "menu start";
  menu.innerHTML =
    "<div class='card home'>" +
    "<div class='home-top'>" +
    `<div class='logo'><h1><em>الكفاحتي</em></h1><p dir='ltr'>EL Kafa7ty</p><img src='${menuPicture("ride-tuk")}' alt=''></div>` +
    "<div class='home-keys' data-from='1'>" + sideKey("jobs", "المهام") + sideKey("garage", "الجراج") +
    `<button type='button' data-act='board'>${ICONS.board}<span>لوحتي</span></button></div>` +
    "<div class='who-am-i' data-from='1'><p class='purse' data-k='purse'></p><button type='button' class='me' data-k='me'></button></div>" +
    "</div>" +
    `<nav class='steps' data-from='1' aria-label='خطوات الاختيار'>${STEPS.map((step) => `<button type='button' data-page='${step.id}'${step.id === "who" || step.id === "road" ? " data-from='2'" : ""} aria-pressed='false'>${step.name}</button>`).join("")}</nav>` +
    "<div class='side-head'><h2 data-k='side-name'></h2><button type='button' data-act='side-back'>رجوع</button></div>" +
    // The shift side, and the race that is off the menu and waits here to come back inside a journey.
    "<button type='button' class='is-hidden' data-tab='shift'></button><button type='button' class='is-hidden' data-mode='taxi'></button><button type='button' class='is-hidden' data-mode='race'></button>" +
    "<div class='home-body'>" +
    "<div class='crash-card is-hidden'><p>اللعبة وقفت فجأة المرة اللي فاتت. تحب تبعت تقرير يساعدنا نصلّحها؟</p><button type='button' data-act='notes'>شوف التقرير</button><button type='button' data-act='notes-no'>مش دلوقتي</button></div>" +
    "<p class='welcome' data-only='0'>توك توك وشارع وزباين. أول مشوار هنعلّمك فيه كل حاجة.</p>" +
    "<div data-body='ride' data-from='1'>" +
    "<div class='pick-card'><h2 data-k='ride-name'></h2><p data-k='job-hint'></p>" +
    "<div class='choices suv-paints is-hidden' id='suv-paints'></div>" +
    "<div id='gearbox' class='is-hidden'><div class='choices rules'>" +
    "<button type='button' class='choice selected' data-box='auto'><b>أوتوماتيك</b></button>" +
    "<button type='button' class='choice' data-box='manual'><b>مانيوال</b></button>" +
    "</div></div></div>" +
    arrow(-1, "المركبة اللي قبلها") + arrow(1, "المركبة اللي بعدها") +
    "<div id='jobs'><div class='choices rides'>" + Object.entries(RIDE_TITLES).map(rideCard).join("") + "</div></div>" +
    "</div>" +
    "<p class='label' data-on='rise'>كفاح سواق: اختار مين يكبر</p>" +
    "<div data-body='who' data-rise>" +
    "<h2 data-on='shift'>مين هيسوق؟</h2>" +
    "<div class='shirts' id='shirts' data-on='shift'></div>" +
    "<div class='choices drivers' id='drivers'></div>" +
    "<label class='name-row' data-on='shift'><span>اسمك في اللعبة</span><input id='driver-name' type='text' autocomplete='off' enterkeyhint='done' maxlength='" + NAME_MAX + "'></label>" +
    "</div>" +
    "<div data-on='rise'><div id='rank-card'></div><div id='life-card'></div><p class='label'>قصص كاملة</p><div id='story-card'></div><div id='legend-card'></div></div>" +
    "<div data-body='road'>" +
    "<div class='pick-card'><h2 data-k='road-name'></h2><p data-k='weather-note'></p></div>" +
    "<div class='choices tracks' id='tracks'></div>" +
    "</div>" +
    "<div data-body='shift'>" +
    "<h2>ورديتك شكلها إيه؟</h2>" +
    "<div id='shift-time' class='pick-row'><p>المدة</p><div class='choices minutes' id='minutes'></div></div>" +
    "<div class='pick-row'><p>الجو</p><div class='choices weathers' id='weathers'></div></div>" +
    `<div class='pick-row'><p>الوقت</p><div class='choices times'>${time("cycle", "يوم كامل") + time("day", "نهار") + time("sunset", "غروب") + time("night", "ليل")}</div></div>` +
    "<p class='hint' data-k='target-hint'></p>" +
    "</div>" +
    "<div data-body='ready'><h2>كله تمام يا معلم؟</h2><div class='summary'></div></div>" +
    "<div data-body='jobs'>" +
    "<div id='daily-card' class='career'></div><div id='career' class='career'></div><div id='work-card' class='career'></div>" +
    "<div id='gift-card'></div>" +
    "<p class='ramadan-row is-hidden'></p>" +
    "</div>" +
    "<div data-body='garage'><div id='garage'>" +
    "<button type='button' class='download' data-act='garage'>افتح الجراج: التعديلات والسواقين والمخزن</button>" +
    "<div id='tuk-shop'><p class='label'>التوكتوك بتاعك</p>" +
    "<div class='choices variants' id='garage-list'></div></div>" +
    "</div></div>" +
    settingsPage() +
    "<div id='race-only' class='is-hidden'>" +
    "<p class='label'>شروط السباق</p>" +
    "<div class='choices rules'>" +
    "<button type='button' class='choice selected' data-laps='1'><b>لفة</b><small>سريعة</small></button>" +
    "<button type='button' class='choice' data-laps='2'><b>لفتين</b><small>أطول</small></button>" +
    "<button type='button' class='choice' data-laps='3'><b>٣ لفات</b><small>بطولة</small></button>" +
    "</div>" +
    "<div class='choices rules'>" +
    "<button type='button' class='choice' data-ai='easy'><b>منافس هادي</b><small>أبطأ منك</small></button>" +
    "<button type='button' class='choice selected' data-ai='normal'><b>منافس عادي</b><small>منافسة</small></button>" +
    "<button type='button' class='choice' data-ai='hard'><b>منافس شرس</b><small>بيزق</small></button>" +
    "</div>" +
    "<div class='choices'>" +
    "<button type='button' class='choice selected' data-vehicle='tuktuk'><i class='swatch tuk'></i><b>توك توك</b><small>برتقالي وأزرق</small></button>" +
    "<button type='button' class='choice' data-vehicle='bicycle'><i class='swatch bike'></i><b>دراجة</b><small>أحمر وأصفر</small></button>" +
    "<button type='button' class='choice' data-vehicle='scooter'><i class='swatch scoot'></i><b>سكوتر</b><small>أبيض ووردي</small></button>" +
    "<button type='button' class='choice' data-vehicle='car'><i class='swatch car'></i><b>عربية</b><small>سريعة وثقيلة</small></button>" +
    "<button type='button' class='choice' data-vehicle='moto'><i class='swatch trike'></i><b>تروسيكل</b><small>عجلة قدام واتنين ورا</small></button>" +
    "</div>" +
    "<p class='label'>الشكل والسرعة</p>" +
    "<div class='choices variants' id='variants'></div>" +
    "</div>" +
    "<p class='locked' data-k='locked'></p>" +
    "<button type='button' class='open-all' data-act='open-all'>افتح كل الاختيارات دلوقتي</button>" +
    "<p class='best is-hidden' data-k='best'></p>" +
    "</div>" +
    "<div class='foot' data-on='shift'>" +
    "<button type='button' class='go' data-act='start'><b>العب</b><small data-k='plan' data-from='1'></small></button>" +
    "<div class='ways' data-from='1'>" +
    "<button type='button' data-act='choose'>اختار بنفسك</button>" +
    `<button type='button' data-tab='rise' aria-pressed='false'>${ICONS.rise}<span>رحلة كفاح<small data-k='rise-note'></small></span></button>` +
    "</div>" +
    "<button type='button' class='step-back' data-act='step-back'>رجوع</button>" +
    "<button type='button' class='step-next' data-act='step-next'></button>" +
    "</div>" +
    "</div>" +
    "<div class='corner'><button type='button' class='sound-key' data-sound></button>" +
    `<button type='button' class='set-key' data-page='set' aria-pressed='false' aria-label='الإعدادات'>${ICONS.set}</button>` +
    `<button type='button' class='radio-chip' data-act='radio' data-from='1'>${ICONS.radio}<span><b>اليوم لايف</b><small></small></span></button>` +
    `<button type='button' class='exit-key' data-act='exit'>${ICONS.exit}<span>خروج</span></button></div>`;
  return menu;
}
