import { arabic } from "./service-menu.ts";
import { BROKEN, DRIVERS, FLEET_STARS, GARAGES, driverOf, fixPrice, inSafe, journey, nextGarage, slotsLeft, tukPrice, type DriverId, type Fleet } from "./fleet.ts";
import { PAINTS, PARTS, STICKERS, nextStep, oilState, tukRating, type PartId, type Workshop } from "./workshop.ts";

export type GarageTab = "power" | "style" | "fleet";
export type GarageAct = { tab: GarageTab } | { part: PartId } | { paint: string } | { sticker: string } | { hire: DriverId } | { fix: number } | { grow: true } | { collect: true } | { close: true };

/** The garage screen. It draws from the save each time and reports taps back. */
export function drawGarage(host: HTMLElement, tab: GarageTab, shop: Workshop, fleet: Fleet, wallet: number, act: (event: GarageAct) => void) {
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
  const look = (kind: "paint" | "sticker", id: string, label: string, price: number, on: boolean, swatch = "") => {
    const have = !id || shop.looks.includes(id);
    return (
      `<button type="button" class="look" data-${kind}="${id}" aria-pressed="${on}"${!have && price > wallet ? " disabled" : ""}>${swatch}` +
      `<b>${label}</b><small>${on ? "متركّب" : have ? "عندك" : `${arabic(price)} ج`}</small></button>`
    );
  };
  const looks =
    tab === "style"
      ? `<p class="label">الدهان</p><div class="looks">${PAINTS.map((item) => look("paint", item.id, item.name, item.price, shop.paint === item.id, item.id ? `<i style="background:#${item.color.toString(16).padStart(6, "0")}"></i>` : "")).join("")}</div>` +
        `<p class="label">جملة على الضهر</p><div class="looks">${STICKERS.map((item) => look("sticker", item.id, item.text || "من غير", item.price, shop.sticker === item.id)).join("")}</div>`
      : `<p class="care">الكاوتش ${arabic(Math.round(shop.tyres))}٪ · الزيت بقاله ${arabic(shop.oil)} مشاوير${oilState(shop.oil) === "ok" ? "" : " · غيّره في مركز الصيانة"}</p>`;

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
          (tuk.health >= 90 ? `<em>سليم</em>` : `<button type="button" data-fix="${index}"${price > wallet ? " disabled" : ""}>صلّح ${arabic(price)} ج</button>`) +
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

  const at = host.querySelector(".garage-body")?.scrollTop ?? 0;
  host.innerHTML =
    `<div class="garage-card"><header><div><b>${rating.title}</b><span class="stars" aria-label="${arabic(rating.stars)} من ٥">${"★".repeat(rating.stars)}${"☆".repeat(5 - rating.stars)}</span></div><strong>${arabic(wallet)} ج</strong></header>` +
    `<nav role="tablist"><button type="button" role="tab" data-tab="power" aria-selected="${tab === "power"}">الأداء</button><button type="button" role="tab" data-tab="style" aria-selected="${tab === "style"}">الشياكة</button><button type="button" role="tab" data-tab="fleet" aria-selected="${tab === "fleet"}">السواقين</button></nav>` +
    `<div class="garage-body">${tab === "fleet" ? crew() : `<ul>${parts}</ul>${looks}`}</div>` +
    `<button type="button" class="close" data-close>تمام، ارجع</button></div>`;
  const body = host.querySelector<HTMLElement>(".garage-body");
  if (body && host.dataset.tab === tab) body.scrollTop = at;
  host.dataset.tab = tab;
  const on = (selector: string, make: (el: HTMLElement) => GarageAct) =>
    host.querySelectorAll<HTMLElement>(selector).forEach((el) => el.addEventListener("click", () => act(make(el))));
  on("[data-tab]", (el) => ({ tab: el.dataset.tab as GarageTab }));
  on("[data-part]", (el) => ({ part: el.dataset.part as PartId }));
  on("[data-paint]", (el) => ({ paint: el.dataset.paint ?? "" }));
  on("[data-sticker]", (el) => ({ sticker: el.dataset.sticker ?? "" }));
  on("[data-hire]", (el) => ({ hire: el.dataset.hire as DriverId }));
  on("[data-fix]", (el) => ({ fix: Number(el.dataset.fix) }));
  on("[data-grow]", () => ({ grow: true }));
  on("[data-collect]", () => ({ collect: true }));
  on("[data-close]", () => ({ close: true }));
}
