import { arabic } from "./service-menu.ts";
import { rentOf, BROKEN, DRIVERS, FLEET_STARS, GARAGES, driverOf, fixPrice, inSafe, journey, canPlan, crowdShare, dayPay, nextGarage, payoff, planFor, slotsLeft, tukPrice, type DriverId, type Fleet } from "./fleet.ts";
import { GOODS, PRICES, askPrice, askText, buyPrice, goodOf, partFor, spaceFor, stockCount, type GoodId, type PriceId, type Store } from "./store.ts";
import type { RideAccountKey } from "./profile.ts";
import { HORNS } from "./horns.ts";
import { RIDE_UPGRADES, upgradePrice, type Gains } from "./vehicle-upgrades.ts";
import { WORDS_MAX, PAINTS, PARTS, STICKERS, nextStep, oilState, tukRating, type PartId, type Workshop } from "./workshop.ts";

export type GarageTab = "ride" | "power" | "style" | "fleet" | "store" | "books";
export type GarageAct = { tab: GarageTab } | { mod: string } | { part: PartId } | { paint: string } | { sticker: string } | { horn: string } | { words: string } | { hire: DriverId } | { planHire: DriverId } | { planGarage: true } | { settle: number } | { post: number; hood: string } | { fix: number } | { part4: number } | { buy: GoodId } | { sell: number; price: PriceId } | { grow: true } | { collect: true } | { close: true };

/** The garage screen. It draws from the save each time and reports taps back. */
export function drawGarage(host: HTMLElement, tab: GarageTab, shop: Workshop, fleet: Fleet, store: Store, wallet: number, roads: Array<{ id: string; name: string; standing: number }>, rank: number, mine: { ride: RideAccountKey; owned: Record<string, number>; gains: Gains; top: number; base: number }, act: (event: GarageAct) => void, today = "") {
  const rating = tukRating(shop);
  const dots = (have: number, all: number) => `<span class="dots" aria-hidden="true">${Array.from({ length: all }, (_, i) => `<i class="${i < have ? "on" : ""}"></i>`).join("")}</span>`;
  const parts = PARTS.filter((card) => card.group === tab)
    .map((card) => {
      const level = shop.parts[card.id];
      const next = nextStep(shop, card.id);
      const short = next && next.price > wallet;
      const button = next
        ? `<button type="button" data-part="${card.id}"${short ? " disabled" : ""}>${short ? `ناقص ${arabic(next.price - wallet)}` : `${arabic(next.price)} ج`}</button>`
        : `<em>كامل</em>`;
      return (
        `<li><span class="icon" aria-hidden="true">${card.icon}</span><div><b>${card.title}: ${card.steps[level]!.name}</b>` +
        `<small>${next ? `الجاي: ${next.name} · ${next.note}` : card.steps[level]!.note}</small>${dots(level + 1, card.steps.length)}</div>${button}</li>`
      );
    })
    .join("");
  const look = (kind: "paint" | "sticker" | "horn", id: string, label: string, price: number, on: boolean, swatch = "") => {
    const have = !id || shop.looks.includes(id);
    return (
      `<button type="button" class="look" data-${kind}="${id}" aria-pressed="${on}"${!have && price > wallet ? " disabled" : ""}>${swatch}` +
      `<b>${label}</b><small>${on ? "متركّب" : have ? "عندك" : `${arabic(price)} ج`}</small></button>`
    );
  };
  const looks =
    tab === "style"
      ? `<p class="label">الدهان</p><div class="looks">${PAINTS.map((item) => look("paint", item.id, item.name, item.price, shop.paint === item.id, item.id ? `<i style="background:#${item.color.toString(16).padStart(6, "0")}"></i>` : "")).join("")}</div>` +
        `<p class="label">جملة على الضهر</p><div class="looks">${STICKERS.map((item) => look("sticker", item.id, item.text || "من غير", item.price, shop.sticker === item.id)).join("")}</div>` +
        (shop.looks.includes("own") ? `<form class="own-words" data-own><input maxlength="${WORDS_MAX}" value="${shop.words.replace(/[&"]/g, "")}" placeholder="اكتب جملتك هنا" aria-label="جملتك على ضهر التوك توك"><button type="submit">اكتبها</button></form>` : "") +
        `<p class="label">الكلاكس · دوس عليه وانت مركّبه تسمعه</p><div class="looks">${HORNS.map((item) => look("horn", item.id, item.name, item.price, shop.horn === item.id)).join("")}</div>`
      : `<p class="care">الكاوتش ${arabic(Math.round(shop.tyres))}٪ · الزيت بقاله ${arabic(shop.oil)} ${shop.oil > 10 ? "مشوار" : "مشاوير"}${oilState(shop.oil) === "ok" ? "" : " · غيّره في مركز الصيانة"}</p>`;

  const RIDE_NAMES: Record<RideAccountKey, string> = { tuk: "التوكتوك", cargo: "التروسيكل", bus: "الأتوبيس", micro: "الميكروباص", car: "التاكسي", suv: "الجيب", bicycle: "العجلة", scooter: "السكوتر" };
  const mods = () => {
    const percent = (value: number) => `${arabic(Math.round(value * 100))}٪`;
    const kmh = (speed: number) => arabic(Math.round(speed * 3.6));
    const meters = [
      { icon: "🏁", name: "أقصى سرعة", now: `${kmh(mine.top)} كم/س`, fill: mine.top / 40 },
      { icon: "💰", name: "الأجرة", now: `+${percent(mine.gains.fare)}`, fill: mine.gains.fare / 1.4 },
      { icon: "💨", name: "النيترو", now: `+${percent(mine.gains.nitro)}`, fill: mine.gains.nitro / 1.1 },
      { icon: "🛡️", name: "الحماية", now: percent(mine.gains.armor), fill: mine.gains.armor / 0.75 },
      { icon: "⛽", name: "التوفير", now: percent(mine.gains.fuel), fill: mine.gains.fuel / 0.6 },
      { icon: "🎁", name: "البقشيش", now: `+${percent(mine.gains.tip)}`, fill: mine.gains.tip / 0.5 },
    ].filter((item) => !(mine.ride === "bicycle" && item.icon === "⛽"));
    const board = `<div class="meters">${meters.map((item) => `<div><span aria-hidden="true">${item.icon}</span><small>${item.name}</small><b>${item.now}</b><i><u style="width:${Math.round(Math.min(1, item.fill) * 100)}%"></u></i></div>`).join("")}</div>`;
    const rows = RIDE_UPGRADES[mine.ride]
      .map((item) => {
        const level = mine.owned[item.id] ?? 0;
        const price = upgradePrice(item, mine.owned);
        const gain = [item.speedBoost ? `سرعة +${arabic(Math.round(item.speedBoost * 100))}٪` : "", item.speedBoost ? `(+${kmh(item.speedBoost * mine.base)} كم/س)` : "", item.fareBoost ? `أجرة +${percent(item.fareBoost)}` : "", item.extra?.nitro ? `نيترو أطول ${percent(item.extra.nitro)}` : "", item.extra?.armor ? `الخبطة أخف ${percent(item.extra.armor)}` : "", item.extra?.fuel ? `بنزين أوفر ${percent(item.extra.fuel)}` : "", item.extra?.tip ? `بقشيش +${percent(item.extra.tip)}` : ""].filter(Boolean).join(" · ");
        const button = price === null ? "<em>كامل</em>" : `<button type="button" data-mod="${item.id}"${price > wallet ? " disabled" : ""}>${price > wallet ? `ناقص ${arabic(price - wallet)}` : `${arabic(price)} ج`}</button>`;
        return `<li><span class="icon" aria-hidden="true">${item.icon}</span><div><b>${item.name}</b><small>${gain} لكل مستوى</small>${dots(level, item.maxLevel)}</div>${button}</li>`;
      })
      .join("");
    return `<p class="stage"><b>تعديلات ${RIDE_NAMES[mine.ride]}</b></p>${board}<ul>${rows}</ul>`;
  };

  const accounts = () => {
    const { books } = fleet;
    const line = (icon: string, name: string, money: number, out = false) => `<li><span class="icon" aria-hidden="true">${icon}</span><div><b>${name}</b></div><em class="${out ? "out" : "in"}">${out ? "-" : "+"}${arabic(money)} ج</em></li>`;
    const came = books.drivers + books.workshop + store.made;
    const gone = books.rent + books.licence + books.fines + books.fixes;
    return (
      `<p class="stage"><b>حسابات الجراج</b> ${books.days ? `في ${arabic(books.days)} يوم شغل` : "لسه مفيش أيام شغل"}</p>` +
      `<p class="label">الأرباح</p><ul>${line("👨", "يوميات السواقين", books.drivers)}${line("🔧", "دخل الورشة", books.workshop)}${line("📦", "بيع قطع الغيار", store.made)}</ul>` +
      `<p class="label">المصاريف</p><ul>${line("🏠", `إيجار الجراج${fleet.garage ? ` · ${arabic(rentOf(fleet))} ج في اليوم` : ""}`, books.rent, true)}${line("📄", "تجديد الرخص · كل أسبوع", books.licence, true)}${line("🚨", "مخالفات المرور", books.fines, true)}${line("🛠️", "تصليح التوكات", books.fixes, true)}</ul>` +
      `<p class="net"><b>الصافي</b><strong class="${came >= gone ? "in" : "out"}">${came >= gone ? "+" : "-"}${arabic(Math.abs(came - gone))} ج</strong></p>` +
      `<p class="care">${books.owed ? `الإيجار والرخص المستحقة ${arabic(books.owed)} ج بتتخصم وانت بتحصّل الخزنة.` : "مفيش حاجة مستحقة عليك."}${today ? ` ${today}` : ""}</p>`
    );
  };

  const stage = journey(fleet, rating.stars);
  const known = (id: string) => roads.find((road) => road.id === id)?.standing ?? 0;
  const crew = () => {
    const free0 = slotsLeft(fleet);
    const money = inSafe(fleet);
    const rows = fleet.tuks
      .map((tuk, index) => {
        const driver = driverOf(tuk.driver);
        const price = fixPrice(fleet, tuk.health);
        const down = tuk.health <= BROKEN;
        return (
          `<li><span class="icon" aria-hidden="true">${down ? "🔧" : driver.icon}</span><div><b>${tuk.name} · ${driver.title}</b>` +
          `<small>${down ? "التوك عطلان ومستني تصليح" : `يومية ${arabic(dayPay(fleet, tuk, known))} ج · في الخزنة ${arabic(tuk.safe)}`}</small>` +
          `<span class="bar${down ? " low" : ""}" role="img" aria-label="حالة التوك ${arabic(Math.round(tuk.health))}٪"><i style="width:${Math.round(tuk.health)}%"></i></span>` +
          `<select class="post" data-post="${index}" aria-label="منطقة ${tuk.name}"><option value="">من غير منطقة</option>${roads.map((road) => `<option value="${road.id}"${road.id === tuk.hood ? " selected" : ""}>${road.name} | +${arabic(Math.round(road.standing / 4))}٪</option>`).join("")}</select></div>` +
          (tuk.health >= 90
            ? `<em>سليم</em>`
            : store.stock[partFor(tuk.health)] > 0
              ? `<button type="button" data-part4="${index}">ركّب ${goodOf(partFor(tuk.health)).one}</button>`
              : `<button type="button" data-fix="${index}"${price > wallet ? " disabled" : ""}>صلّح ${arabic(price)} ج</button>`) +
          `</li>`
        );
      })
      .join("");
    const next = nextGarage(fleet);
    const price = tukPrice(fleet);
    /** The second button under a dear thing: a part of it now, the rest after the shifts. */
    const partly = (cost: number, tag: string) => {
      if (!canPlan(fleet, rank, cost)) return "";
      const { down } = planFor(cost);
      return `<button type="button" class="plan" ${tag}${down > wallet ? " disabled" : ""}>${down > wallet ? `مقدم ${arabic(down)}` : `قسّط | ادفع ${arabic(down)}`}</button>`;
    };
    const plans = fleet.plans.length
      ? `<p class="label">أقساط ماشية</p><ul>${fleet.plans
          .map((plan, i) => `<li><span class="icon" aria-hidden="true">🧾</span><div><b>${plan.title}</b><small>باقي ${arabic(plan.left)} ج | ${arabic(Math.min(plan.share, plan.left))} ج بعد كل وردية</small></div><button type="button" data-settle="${i}"${payoff(plan) > wallet ? " disabled" : ""}>سدّد الكل ${arabic(payoff(plan))}</button></li>`)
          .join("")}</ul><p class="care">القسط بيتدفع من خزنة الجراج الأول، وبعدها من محفظة المركبة اللي بتسوقها. لو الفلوس ناقصة بيستنى من غير غرامة.</p>`
      : "";
    const terms = canPlan(fleet, rank, 2500) && (next || free0 > 0) ? `<p class="care">التقسيط: ٣٠٪ مقدم والباقي على ١٠ ورديات بمصاريف ثابتة ١٠٪. لو سددت بدري مصاريف الباقي بتتشال.</p>` : rank < 2 ? `<p class="care">🔒 التقسيط بيفتح من رتبة أسطى.</p>` : "";
    const shared = crowdShare(fleet.tuks.length) < 1 ? `<p class="care">بعد أول ٣ سواقين، الباقي بيقسموا معاهم نفس الزباين، فاليومية بتقل شوية.</p>` : "";
    const free = slotsLeft(fleet);
    const locked = rating.stars < FLEET_STARS;
    const hiring = locked
      ? `<p class="care">🔒 طوّر التوك بتاعك لحد ${arabic(FLEET_STARS)} نجوم الأول. دلوقتي ${arabic(rating.stars)}.</p>`
      : free <= 0
        ? `<p class="care">${next ? "مفيش مكان لتوك جديد. كبّر الجراج الأول." : "الجراج مليان."}</p>`
        : `<p class="label">توك جديد بسواق · ${arabic(price)} ج · أماكن فاضية: ${arabic(free)}</p><ul>${DRIVERS.map(
            (driver) =>
              `<li><span class="icon" aria-hidden="true">${driver.icon}</span><div><b>${driver.title} · ${arabic(driver.pay)} ج اليومية</b><small>${driver.note}</small></div>` +
              `<button type="button" data-hire="${driver.id}"${price > wallet ? " disabled" : ""}>${price > wallet ? `ناقص ${arabic(price - wallet)}` : "عيّنه"}</button>${partly(price, `data-plan-hire="${driver.id}"`)}</li>`,
          ).join("")}</ul>`;
    const grow =
      next && fleet.tuks.length
        ? `<p class="label">${GARAGES[fleet.garage]!.name}</p><ul><li><span class="icon" aria-hidden="true">🏠</span><div><b>${next.name} · ${arabic(next.slots)} توكاتك</b><small>${fleet.garage ? "" : "تصليح بنص التمن · "}ورشة بتكسب ${arabic(next.shop)} ج في اليوم</small></div>` +
          `<button type="button" data-grow${next.price > wallet ? " disabled" : ""}>${next.price > wallet ? `ناقص ${arabic(next.price - wallet)}` : `${arabic(next.price)} ج`}</button>${partly(next.price, "data-plan-garage")}</li></ul>`
        : "";
    return (
      `<p class="stage"><b>المرحلة ${arabic(stage.step)} من ٤: ${stage.title}</b><small>${stage.goal}</small></p>` +
      (fleet.tuks.length ? `<button type="button" class="collect" data-collect${money ? "" : " disabled"}>${money ? `حصّل ${arabic(Math.max(0, money - fleet.books.owed))} ج${fleet.books.owed ? ` بعد خصم ${arabic(Math.min(money, fleet.books.owed))}` : ""}` : "الخزنة فاضية"}</button>` : "") +
      plans +
      (fleet.tuks.length ? `<ul>${rows}</ul>` : "") +
      shared +
      hiring +
      grow +
      terms
    );
  };

  const shelf = () => {
    if (!fleet.tuks.length) return `<p class="care">🔒 المخزن بيفتح مع أول توك تشتريه وتعيّن عليه سواق.</p>`;
    const room = spaceFor(fleet.garage) - stockCount(store);
    const asks = store.asks
      .map((ask) => {
        const good = goodOf(ask.good);
        const have = store.stock[ask.good] > 0;
        return (
          `<li class="ask"><div><b>${ask.who}: ${ask.job === "fix" ? `ركّب لي ${good.one}` : `عايز ${good.one}`}</b><small>${askText(ask)}</small></div>` +
          (have
            ? `<div class="offers">${PRICES.map((price) => `<button type="button" data-sell="${ask.key}" data-price="${price.id}"><b>${arabic(askPrice(ask, price.id, store))} ج</b><small>${price.name}</small></button>`).join("")}</div>`
            : `<small class="none">مش عندك. اشتريها من السوق تحت، هو مستني ${ask.days > 1 ? `${arabic(ask.days)} أيام` : "النهارده بس"}.</small>`) +
          `</li>`
        );
      })
      .join("");
    const market = GOODS.map((good) => {
      const price = buyPrice(store, good.id);
      const cheap = store.deal === good.id;
      const note = cheap ? "لقطة النهارده!" : price > good.base * 1.08 ? "غالي النهارده" : price < good.base * 0.92 ? "رخيص النهارده" : "سعره عادي";
      const stop = price > wallet ? `ناقص ${arabic(price - wallet)}` : room <= 0 ? "مليان" : "";
      return (
        `<li class="${cheap ? "hot" : ""}"><span class="icon" aria-hidden="true">${good.icon}</span><div><b>${good.name} · عندك ${arabic(store.stock[good.id])}</b><small>${note}</small></div>` +
        `<button type="button" data-buy="${good.id}"${stop ? " disabled" : ""}>${stop || `${arabic(price)} ج`}</button></li>`
      );
    }).join("");
    return (
      `<p class="label">زباين مستنيين</p>${asks ? `<ul>${asks}</ul>` : `<p class="care">مفيش حد دلوقتي. بييجوا كل يوم شغل.</p>`}` +
      `<p class="label">تاجر الجملة · فاضي في المخزن ${arabic(Math.max(0, room))}</p><ul>${market}</ul>`
    );
  };

  const at = host.querySelector(".garage-body")?.scrollTop ?? 0;
  host.innerHTML =
    `<div class="garage-card"><header><div><b>${rating.title.replace("توكتوك", { tuk: "توكتوك", cargo: "تروسيكل", bus: "أتوبيس", micro: "ميكروباص", car: "تاكسي", suv: "جيب", bicycle: "عجل", scooter: "سكوتر" }[mine.ride])}</b><span class="stars" aria-label="${arabic(rating.stars)} من ٥">${"★".repeat(rating.stars)}${"☆".repeat(5 - rating.stars)}</span></div><strong>${arabic(wallet)} ج</strong></header>` +
    `<nav role="tablist"><button type="button" role="tab" data-tab="ride" aria-selected="${tab === "ride"}">التعديلات</button><button type="button" role="tab" data-tab="power" aria-selected="${tab === "power"}">الأداء</button><button type="button" role="tab" data-tab="style" aria-selected="${tab === "style"}">الشياكة</button><button type="button" role="tab" data-tab="fleet" aria-selected="${tab === "fleet"}">السواقين</button><button type="button" role="tab" data-tab="store" aria-selected="${tab === "store"}">المخزن${store.asks.length ? ` <i class="count">${arabic(store.asks.length)}</i>` : ""}</button><button type="button" role="tab" data-tab="books" aria-selected="${tab === "books"}">الحسابات</button></nav>` +
    `<div class="garage-body">${tab === "ride" ? mods() : tab === "store" ? shelf() : tab === "fleet" ? crew() : tab === "books" ? accounts() : `<ul>${parts}</ul>${looks}`}</div>` +
    `<button type="button" class="close" data-close>تمام، ارجع</button></div>`;
  const body = host.querySelector<HTMLElement>(".garage-body");
  if (body && host.dataset.shown === tab) body.scrollTop = at;
  host.dataset.shown = tab;
  const on = (selector: string, make: (el: HTMLElement) => GarageAct) =>
    host.querySelectorAll<HTMLElement>(selector).forEach((el) => el.addEventListener("click", () => act(make(el))));
  on("[data-tab]", (el) => ({ tab: el.dataset.tab as GarageTab }));
  on("[data-mod]", (el) => ({ mod: el.dataset.mod ?? "" }));
  on("[data-part]", (el) => ({ part: el.dataset.part as PartId }));
  on("[data-paint]", (el) => ({ paint: el.dataset.paint ?? "" }));
  on("[data-sticker]", (el) => ({ sticker: el.dataset.sticker ?? "" }));
  on("[data-horn]", (el) => ({ horn: el.dataset.horn ?? "" }));
  on("[data-hire]", (el) => ({ hire: el.dataset.hire as DriverId }));
  on("[data-plan-hire]", (el) => ({ planHire: el.dataset.planHire as DriverId }));
  on("[data-plan-garage]", () => ({ planGarage: true }));
  on("[data-settle]", (el) => ({ settle: Number(el.dataset.settle) }));
  on("[data-fix]", (el) => ({ fix: Number(el.dataset.fix) }));
  on("[data-part4]", (el) => ({ part4: Number(el.dataset.part4) }));
  on("[data-buy]", (el) => ({ buy: el.dataset.buy as GoodId }));
  on("[data-sell]", (el) => ({ sell: Number(el.dataset.sell), price: el.dataset.price as PriceId }));
  on("[data-grow]", () => ({ grow: true }));
  host.querySelectorAll<HTMLSelectElement>("[data-post]").forEach((el) => el.addEventListener("change", () => act({ post: Number(el.dataset.post), hood: el.value })));
  on("[data-collect]", () => ({ collect: true }));
  host.querySelector<HTMLFormElement>("[data-own]")?.addEventListener("submit", (event) => {
    event.preventDefault();
    act({ words: (event.currentTarget as HTMLFormElement).querySelector("input")!.value });
  });
  on("[data-close]", () => ({ close: true }));
}
