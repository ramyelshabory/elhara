import { arabic } from "./service-menu.ts";
import { PAINTS, PARTS, STICKERS, nextStep, oilState, tukRating, type PartId, type Workshop } from "./workshop.ts";

export type GarageTab = "power" | "style";
export type GarageAct = { tab: GarageTab } | { part: PartId } | { paint: string } | { sticker: string } | { close: true };

/** The garage screen. It draws from the save each time and reports taps back. */
export function drawGarage(host: HTMLElement, tab: GarageTab, shop: Workshop, wallet: number, act: (event: GarageAct) => void) {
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

  const at = host.querySelector(".garage-body")?.scrollTop ?? 0;
  host.innerHTML =
    `<div class="garage-card"><header><div><b>${rating.title}</b><span class="stars" aria-label="${arabic(rating.stars)} من ٥">${"★".repeat(rating.stars)}${"☆".repeat(5 - rating.stars)}</span></div><strong>${arabic(wallet)} ج</strong></header>` +
    `<nav role="tablist"><button type="button" role="tab" data-tab="power" aria-selected="${tab === "power"}">الأداء</button><button type="button" role="tab" data-tab="style" aria-selected="${tab === "style"}">الشياكة</button></nav>` +
    `<div class="garage-body"><ul>${parts}</ul>${looks}</div>` +
    `<button type="button" class="close" data-close>تمام، ارجع</button></div>`;
  const body = host.querySelector<HTMLElement>(".garage-body");
  if (body) body.scrollTop = at;
  const on = (selector: string, make: (el: HTMLElement) => GarageAct) =>
    host.querySelectorAll<HTMLElement>(selector).forEach((el) => el.addEventListener("click", () => act(make(el))));
  on("[data-tab]", (el) => ({ tab: el.dataset.tab as GarageTab }));
  on("[data-part]", (el) => ({ part: el.dataset.part as PartId }));
  on("[data-paint]", (el) => ({ paint: el.dataset.paint ?? "" }));
  on("[data-sticker]", (el) => ({ sticker: el.dataset.sticker ?? "" }));
  on("[data-close]", () => ({ close: true }));
}
