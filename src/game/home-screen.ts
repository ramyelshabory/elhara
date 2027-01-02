import { ICONS, menuPicture } from "./menu-icons.ts";
import { NAME_MAX, type RideAccountKey } from "./profile.ts";
import { settingsPage } from "./settings-panel.ts";

const rideCard = (id: RideAccountKey, name: string) =>
  `<button type='button' class='choice${id === "tuk" ? " selected" : ""}' data-job='${id}'><img src='${menuPicture(`ride-${id}`)}' alt='' width='84' height='50'><b>${name}</b></button>`;
const pageKey = (id: "set" | "ride" | "who" | "road" | "jobs" | "garage", name: string, from: number) =>
  `<button type='button' data-page='${id}' data-from='${from}' aria-pressed='false'>${ICONS[id]}<span>${name}</span></button>`;

/** The start screen, before the engine fills it and listens to it. */
export function buildHome() {
  const menu = document.createElement("div");
  menu.className = "menu";
  menu.innerHTML =
    "<div class='card home'>" +
    "<div class='home-top'>" +
    `<div class='logo'><h1><em>الكفاحتي</em></h1><p dir='ltr'>EL Kafa7ty</p><img src='${menuPicture("ride-tuk")}' alt=''></div>` +
    "<div class='home-keys'><button type='button' class='sound-key' data-sound></button>" +
    `<button type='button' class='set-key' data-page='set' data-only='0' aria-pressed='false' aria-label='الضبط'>${ICONS.set}</button>` +
    `<button type='button' class='board-key' data-act='board' data-from='1' aria-label='لوحتي'>${ICONS.board}</button>` +
    "<p class='purse' data-k='purse' data-from='1'></p></div>" +
    "<button type='button' class='me' data-k='me' data-from='1'></button>" +
    "</div>" +
    "<div class='tabs' data-from='1'>" +
    `<button type='button' class='choice selected' data-tab='shift' aria-pressed='true'>${ICONS.clock}<span><b>وردية</b><small>حمّل ووصّل واكسب</small></span></button>` +
    `<button type='button' class='choice' data-tab='rise' aria-pressed='false'>${ICONS.rise}<span><b>رحلة كفاح</b><small data-k='rise-note'></small></span></button>` +
    // The race is off the menu, and waits here to come back inside a journey.
    "<button type='button' class='is-hidden' data-mode='taxi'></button><button type='button' class='is-hidden' data-mode='race'></button>" +
    "</div>" +
    "<div class='pages' data-on='shift' data-from='1'>" +
    pageKey("set", "الضبط", 1) + pageKey("ride", "المركبة", 1) + pageKey("who", "السواق", 2) + pageKey("road", "الطريق", 2) + pageKey("jobs", "المهام", 1) + pageKey("garage", "الجراج", 1) +
    "</div>" +
    "<div class='home-body'>" +
    "<div class='crash-card is-hidden'><p>اللعبة وقفت فجأة المرة اللي فاتت. تحب تبعت تقرير يساعدنا نصلّحها؟</p><button type='button' data-act='notes'>شوف التقرير</button><button type='button' data-act='notes-no'>مش دلوقتي</button></div>" +
    "<p class='welcome' data-only='0'>توك توك وشارع وزباين. أول مشوار هنعلّمك فيه كل حاجة.</p>" +
    "<div data-body='ride' data-from='1'>" +
    "<div id='jobs'>" +
    "<div class='choices rides'>" +
    rideCard("tuk", "توك توك") + rideCard("cargo", "تروسيكل") + rideCard("bus", "أتوبيس") + rideCard("micro", "ميكروباص") + rideCard("car", "تاكسي") + rideCard("suv", "جيب SUV") + rideCard("scooter", "سكوتر") + rideCard("bicycle", "عجلة") +
    "</div>" +
    "<div class='choices suv-paints is-hidden' id='suv-paints'></div>" +
    "<p class='hint' data-k='job-hint'></p>" +
    "</div>" +
    "<div id='gearbox' class='is-hidden' data-on='shift'>" +
    "<p class='label'>ناقل العربية</p>" +
    "<div class='choices rules'>" +
    "<button type='button' class='choice selected' data-box='auto'><b>أوتوماتيك</b><small>الغيار لوحده</small></button>" +
    "<button type='button' class='choice' data-box='manual'><b>مانيوال</b><small>أنت اللي تغيّر</small></button>" +
    "</div>" +
    "</div>" +
    "</div>" +
    "<p class='label' data-on='rise'>كفاح سواق: اختار مين يكبر</p>" +
    "<div data-body='who' data-rise>" +
    "<div class='shirts' id='shirts' data-on='shift'></div>" +
    "<div class='choices drivers' id='drivers'></div>" +
    "<label class='name-row' data-on='shift'><span>اسمك في اللعبة</span><input id='driver-name' type='text' autocomplete='off' enterkeyhint='done' maxlength='" + NAME_MAX + "'></label>" +
    "</div>" +
    "<div data-on='rise'><div id='rank-card'></div><div id='life-card'></div><p class='label'>قصص كاملة</p><div id='story-card'></div><div id='legend-card'></div></div>" +
    "<div data-body='road'>" +
    "<div class='choices tracks' id='tracks'></div>" +
    "<div class='choices weathers' id='weathers'></div>" +
    "<p class='hint' data-k='weather-note'></p>" +
    "</div>" +
    "<div data-body='jobs'>" +
    "<div id='shift-time'>" +
    "<div class='choices minutes' id='minutes'></div>" +
    "<p class='label'><small data-k='target-hint'></small></p>" +
    "</div>" +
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
    "<button type='button' class='go' data-act='start' data-on='shift'><b>العب</b><small data-k='plan' data-from='1'></small></button>" +
    "</div>" +
    `<button type='button' class='radio-chip' data-act='radio' data-from='1'>${ICONS.radio}<span><b>اليوم لايف</b><small></small></span></button>` +
    `<button type='button' class='exit-key' data-act='exit'>${ICONS.exit}<span>خروج</span></button>`;
  return menu;
}
