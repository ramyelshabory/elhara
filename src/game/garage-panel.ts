import { arabic } from "./service-menu.ts";
import { BROKEN, DRIVERS, FLEET_STARS, GARAGES, driverOf, fixPrice, inSafe, journey, nextGarage, slotsLeft, tukPrice, type DriverId, type Fleet } from "./fleet.ts";
import { GOODS, PRICES, askPrice, askText, buyPrice, goodOf, partFor, spaceFor, stockCount, type GoodId, type PriceId, type Store } from "./store.ts";
import type { RideAccountKey } from "./profile.ts";
import { HORNS } from "./horns.ts";
import { RIDE_UPGRADES, upgradePrice, type Gains } from "./vehicle-upgrades.ts";
import { PAINTS, PARTS, STICKERS, nextStep, oilState, tukRating, type PartId, type Workshop } from "./workshop.ts";

export type GarageTab = "ride" | "power" | "style" | "fleet" | "store";
export type GarageAct = { tab: GarageTab } | { mod: string } | { part: PartId } | { paint: string } | { sticker: string } | { horn: string } | { hire: DriverId } | { fix: number } | { part4: number } | { buy: GoodId } | { sell: number; price: PriceId } | { grow: true } | { collect: true } | { close: true };

/** The garage screen. It draws from the save each time and reports taps back. */
export function drawGarage(host: HTMLElement, tab: GarageTab, shop: Workshop, fleet: Fleet, store: Store, wallet: number, mine: { ride: RideAccountKey; owned: Record<string, number>; gains: Gains; top: number; base: number }, act: (event: GarageAct) => void) {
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
        `<p class="label">الكلاكس · دوس عليه وانت مركّبه تسمعه</p><div class="looks">${HORNS.map((item) => look("horn", item.id, item.name, item.price, shop.horn === item.id)).join("")}</div>`
      : `<p class="care">الكاوتش ${arabic(Math.round(shop.tyres))}٪ · الزيت بقاله ${arabic(shop.oil)} مشاوير${oilState(shop.oil) === "ok" ? "" : " · غيّره في مركز الصيانة"}</p>`;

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

  const stage = journey(fleet, rating.stars);
  const crew = () => {
    const money = inSafe(fleet);
    const rows = fleet.tuks
      .map((tuk, index) => {
        const driver = driverOf(tuk.driver);
        const price = fixPrice(fleet, tuk.health);
        const down = tuk.health <= BROKEN;
        return (
          `<li><span class="icon" aria-hidden="true">${down ? "🔧" : driver.icon}</span><div><b>${tuk.name} · ${driver.title}</b>` +
          `<small>${down ? "التوك عطلان ومستني تصليح" : `يومية ${arabic(driver.pay)} ج · في الخزنة ${arabic(tuk.safe)}`}</small>` +
          `<span class="bar${down ? " low" : ""}" role="img" aria-label="حالة التوك ${arabic(Math.round(tuk.health))}٪"><i style="width:${Math.round(tuk.health)}%"></i></span></div>` +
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
    const free = slotsLeft(fleet);
    const locked = rating.stars < FLEET_STARS;
    const hiring = locked
      ? `<p class="care">🔒 طوّر التوك بتاعك لحد ${arabic(FLEET_STARS)} نجوم الأول. دلوقتي ${arabic(rating.stars)}.</p>`
      : free <= 0
        ? `<p class="care">${next ? "مفيش مكان لتوك جديد. كبّر الجراج الأول." : "الجراج مليان."}</p>`
        : `<p class="label">توك جديد بسواق · ${arabic(price)} ج · أماكن فاضية: ${arabic(free)}</p><ul>${DRIVERS.map(
            (driver) =>
              `<li><span class="icon" aria-hidden="true">${driver.icon}</span><div><b>${driver.title} · ${arabic(driver.pay)} ج اليومية</b><small>${driver.note}</small></div>` +
              `<button type="button" data-hire="${driver.id}"${price > wallet ? " disabled" : ""}>${price > wallet ? `ناقص ${arabic(price - wallet)}` : "عيّنه"}</button></li>`,
          ).join("")}</ul>`;
    const grow =
      next && fleet.tuks.length
        ? `<p class="label">${GARAGES[fleet.garage]!.name}</p><ul><li><span class="icon" aria-hidden="true">🏠</span><div><b>${next.name} · ${arabic(next.slots)} توكاتك</b><small>${fleet.garage ? "" : "تصليح بنص التمن · "}ورشة بتكسب ${arabic(next.shop)} ج في اليوم</small></div>` +
          `<button type="button" data-grow${next.price > wallet ? " disabled" : ""}>${next.price > wallet ? `ناقص ${arabic(next.price - wallet)}` : `${arabic(next.price)} ج`}</button></li></ul>`
        : "";
    return (
      `<p class="stage"><b>المرحلة ${arabic(stage.step)} من ٤: ${stage.title}</b><small>${stage.goal}</small></p>` +
      (fleet.tuks.length ? `<button type="button" class="collect" data-collect${money ? "" : " disabled"}>${money ? `حصّل ${arabic(money)} ج` : "الخزنة فاضية"}</button><ul>${rows}</ul>` : "") +
      hiring +
      grow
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
            ? `<div class="offers">${PRICES.map((price) => `<button type="button" data-sell="${ask.key}" data-price="${price.id}"><b>${arabic(askPrice(ask, price.id))} ج</b><small>${price.name}</small></button>`).join("")}</div>`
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
    `<nav role="tablist"><button type="button" role="tab" data-tab="ride" aria-selected="${tab === "ride"}">التعديلات</button><button type="button" role="tab" data-tab="power" aria-selected="${tab === "power"}">الأداء</button><button type="button" role="tab" data-tab="style" aria-selected="${tab === "style"}">الشياكة</button><button type="button" role="tab" data-tab="fleet" aria-selected="${tab === "fleet"}">السواقين</button><button type="button" role="tab" data-tab="store" aria-selected="${tab === "store"}">المخزن${store.asks.length ? ` <i class="count">${arabic(store.asks.length)}</i>` : ""}</button></nav>` +
    `<div class="garage-body">${tab === "ride" ? mods() : tab === "store" ? shelf() : tab === "fleet" ? crew() : `<ul>${parts}</ul>${looks}`}</div>` +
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
  on("[data-fix]", (el) => ({ fix: Number(el.dataset.fix) }));
  on("[data-part4]", (el) => ({ part4: Number(el.dataset.part4) }));
  on("[data-buy]", (el) => ({ buy: el.dataset.buy as GoodId }));
  on("[data-sell]", (el) => ({ sell: Number(el.dataset.sell), price: el.dataset.price as PriceId }));
  on("[data-grow]", () => ({ grow: true }));
  on("[data-collect]", () => ({ collect: true }));
  on("[data-close]", () => ({ close: true }));
}
