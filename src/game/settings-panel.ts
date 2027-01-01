/** The settings page of the start screen. The engine listens to the buttons by their `data-` names. */
export const settingsPage = () =>
  "<div data-body='set'>" +
  "<button type='button' class='download' data-act='lesson'>إعادة شرح اللعب</button>" +
  "<button type='button' class='download' data-act='cool'></button>" +
  "<button type='button' class='download' data-act='perf' aria-pressed='false'>عدّاد سرعة الرسم</button>" +
  "<button type='button' class='download' data-act='camera'></button>" +
  "<button type='button' class='download' data-act='haggle'></button>" +
  "<button type='button' class='download' data-act='ramadan'></button>" +
  "<button type='button' class='download' data-act='buzz'></button>" +
  "<button type='button' class='download' data-act='bloom'></button>" +
  "<button type='button' class='download' data-act='notes'>تقارير الأعطال</button>" +
  "<a class='download privacy' href='privacy.html' target='_blank' rel='noopener'>سياسة الخصوصية</a>" +
  "<div class='choices times'>" +
  "<button type='button' class='choice selected' data-time='cycle'><b>يوم كامل</b><small>صبح وليل في دقيقتين</small></button>" +
  "<button type='button' class='choice' data-time='day'><b>نهار</b><small>سما صافية</small></button>" +
  "<button type='button' class='choice' data-time='sunset'><b>غروب</b><small>الضوء الدافي</small></button>" +
  "<button type='button' class='choice' data-time='night'><b>ليل</b><small>قمر وأعمدة</small></button>" +
  "</div>" +
  "<div class='choices rules'>" +
  "<button type='button' class='choice' data-gfx='auto'><b>تلقائي</b><small>حسب موبايلك</small></button>" +
  "<button type='button' class='choice' data-gfx='low'><b>رسوم خفيفة</b><small>موبايل</small></button>" +
  "<button type='button' class='choice' data-gfx='medium'><b>رسوم وسط</b><small>متوازنة</small></button>" +
  "<button type='button' class='choice' data-gfx='high'><b>رسوم عالية</b><small>تفاصيل</small></button>" +
  "</div>" +
  "<p class='hint keys-hint'>W بنزين | S فرامل | A D دوران | Shift نيترو | فرامل وأنت لفّ تعمل انجراف</p>" +
  "<p class='hint'>شخصيات: Quaternius · CC0 · الأصوات مُصنّعة: tiny-voca و Kokoro · Apache 2.0 · الكلاكسات: تسجيلات حقيقية · Freesound CC0 · الخطوط: Lalezar و Cairo · OFL</p>" +
  "</div>";
