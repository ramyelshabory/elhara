import { arabic } from "./service-menu.ts";
import { LAST_DAY, LEGEND_NAME, MAX_LEVEL, STAGES, dayIncome, eventNow, goalPay, holdings, homeCost, isFirm, legendPlan, levelPrice, moneyText, stageOf, toNext, type LegendState } from "./legend.ts";
import type { LegendChoice } from "./legend-events.ts";
import { sceneArt } from "./story-art.ts";

/** The door to the journey, under the other story. */
export function legendCard(state: LegendState | null) {
  const small = !state ? "من عجلة وخمسين جنيه، لملك السيارات والبترول والمعادن" : `اليوم ${arabic(state.day)} من ${arabic(LAST_DAY)} · ${state.crown ? "لبس التاج" : stageOf(state).name}`;
  return `<button type="button" class="story-card is-legend"><i aria-hidden="true">👑</i><span><b>${LEGEND_NAME}</b><small>${small}</small></span><em aria-hidden="true">‹</em></button>`;
}

export type LegendAct = "drive" | "rest" | "skip" | "rise" | "garage" | "leave" | "reset" | { buy: number } | { choice: LegendChoice };

/** One day, two days, three to ten days, and then a day again. */
const daysText = (n: number) => (n === 1 ? "يوم واحد" : n === 2 ? "يومين" : n <= 10 ? `${arabic(n)} أيام` : `${arabic(n)} يوم`);
const percent = (value: number) => `${arabic(Math.round(value * 100))}٪`;
const row = (name: string, value: string, bad = false) => `<li><span>${name}</span><b${bad ? ` class="bad"` : ""}>${value}</b></li>`;
const bar = (share: number) => `<i class="bar"><u style="width:${Math.round(Math.min(1, share) * 100)}%"></u></i>`;

const head = (state: LegendState) =>
  `<header><div><small>${stageOf(state).icon} ${state.crown ? "الملك" : stageOf(state).rank}</small><b>اليوم ${arabic(state.day)} <small>من ${arabic(LAST_DAY)}</small></b></div><div class="purse"><b>${moneyText(state.cash)}</b><small>سمعة ${arabic(state.rep)}</small></div></header>${bar(state.day / LAST_DAY)}`;

/** The whole way, from the bicycle to the crown. */
const road = (state: LegendState) =>
  `<details><summary>الطريق كله · المرحلة ${arabic(state.stage + 1)} من ${arabic(STAGES.length)}</summary><ol>${STAGES.map(
    (stage, i) => `<li class="${i < state.stage || state.crown ? "is-done" : i === state.stage ? "is-now" : ""}"><span aria-hidden="true">${stage.icon}</span><b>${stage.name}</b><small>${i < state.stage || state.crown ? "✓" : moneyText(stage.target)}</small></li>`,
  ).join("")}</ol></details>`;

function ledger(state: LegendState) {
  const { last } = state;
  if (!last) return "";
  const title = last.days > 1 ? `حساب ${daysText(last.days)}` : `حساب اليوم ${arabic(last.day)}`;
  const from = last.how === "drove" ? (isFirm(state) ? "دخل الشركة ووردية المدير" : "مكسب الوردية") : last.how === "rested" ? "ابن عمك اشتغل مكانك" : "دخل الشركة";
  return `<section><h3>${title}</h3><ul>${row(from, `+${moneyText(last.made)}`)}${last.bonus ? row("هدف اليوم اتحقق", `+${moneyText(last.bonus)}`) : ""}${last.spent ? row("مصاريف البيت", `−${moneyText(last.spent)}`, true) : ""}</ul></section>`;
}

function target(state: LegendState) {
  const stage = stageOf(state);
  if (state.crown) return `<section><h3>لبست التاج في اليوم ${arabic(state.crown)} 👑</h3><p>${state.crown <= LAST_DAY ? "وصلت للقمة جوه الألف يوم." : "وصلت للقمة، والطريق كان أطول شوية."} الإمبراطورية مفتوحة، كمّل زي ما تحب.</p></section>`;
  const need = toNext(state);
  return (
    `<section><h3>التارجت <small>${stage.next}</small></h3><p>${moneyText(state.cash)} من <b>${moneyText(stage.target)}</b></p>${bar(state.cash / stage.target)}` +
    (stage.drops ? `<p>${arabic(Math.min(state.drops, stage.drops))} من <b>${arabic(stage.drops)}</b> توصيلة</p>${bar(state.drops / stage.drops)}` : "") +
    (need.ready ? `<button type="button" class="rise" data-do="rise">${stage.next} · ${moneyText(stage.target)}</button>` : "") +
    `</section>`
  );
}

const boost = (state: LegendState) =>
  state.boost.days ? row(state.boost.share > 0 ? "الشغل ماشي أحسن" : "الشغل مأثّر", `${state.boost.share > 0 ? "+" : "−"}${percent(Math.abs(state.boost.share))} لمدة ${daysText(state.boost.days)}`, state.boost.share < 0) : "";

/** An event waits for an answer before the day goes on. */
function drawEvent(host: HTMLElement, state: LegendState, act: (what: LegendAct) => void) {
  const event = eventNow(state)!;
  host.innerHTML =
    `<div class="story-hub legend">${head(state)}<div class="hub-body is-event"><div class="art">${sceneArt(stageOf(state).place, ["abu"], "abu")}</div><section><h3>${event.title}</h3><p>${event.text}</p></section></div>` +
    `<div class="picks">${event.choices.map((choice, i) => `<button type="button" data-choice="${i}">${choice.label}${choice.risk ? " <small>فيها مخاطرة</small>" : ""}</button>`).join("")}</div></div>`;
  host.querySelectorAll<HTMLElement>("[data-choice]").forEach((el) => el.addEventListener("click", () => act({ choice: event.choices[Number(el.dataset.choice)]! })));
}

/** What came of the answer, before the desk comes back. */
export function drawResult(host: HTMLElement, state: LegendState, text: string, money: number, go: () => void) {
  host.innerHTML =
    `<div class="story-hub legend">${head(state)}<div class="hub-body is-event"><div class="art">${sceneArt(stageOf(state).place, ["abu"], "abu")}</div><section><p>${text}</p>${money ? `<ul>${row(money > 0 ? "دخل الخزنة" : "خرج من الخزنة", `${money > 0 ? "+" : "−"}${moneyText(Math.abs(money))}`, money < 0)}</ul>` : ""}</section></div>` +
    `<button type="button" class="next">كمّل</button></div>`;
  host.querySelector("button")!.addEventListener("click", go);
}

export function drawLegend(host: HTMLElement, state: LegendState, roadName: string, sky: string, act: (what: LegendAct) => void) {
  if (eventNow(state)) {
    drawEvent(host, state, act);
    return;
  }
  const stage = stageOf(state);
  const plan = legendPlan(state);
  const today = `<section><h3>${isFirm(state) ? "وردية المدير" : "النهارده"}</h3><ul>${row("المكان", roadName)}${row("الجو", sky)}${row("الهدف", plan.goal.text)}${row("مكافأة الهدف", moneyText(goalPay(state)))}${isFirm(state) ? "" : row("مصاريف البيت", moneyText(homeCost(state)))}${plan.rival ? row("خد بالك", "حمو نازل يخطف الزباين", true) : ""}</ul></section>`;
  const firm = stage.assets
    ? `<section><h3>${stage.name}</h3><ul>${row("الدخل كل يوم", moneyText(dayIncome(state)))}${holdings(state) ? row("منها من شركاتك القديمة", moneyText(holdings(state))) : ""}${boost(state)}</ul><div class="assets">${stage.assets
        .map((asset, i) => {
          const price = levelPrice(state, i);
          return `<button type="button" data-buy="${i}"${price === null || price > state.cash ? " disabled" : ""}><span aria-hidden="true">${asset.icon}</span><b>${asset.name}</b><small>مستوى ${arabic(state.levels[i]!)} من ${arabic(MAX_LEVEL)}</small><em>${price === null ? "كامل" : moneyText(price)}</em></button>`;
        })
        .join("")}</div></section>`
    : state.boost.days ? `<section><ul>${boost(state)}</ul></section>` : "";
  const main = isFirm(state)
    ? `<div class="hub-row"><button type="button" class="next" data-do="rest">عدّي اليوم</button><button type="button" class="next" data-do="skip">عدّي أسبوع</button></div><div class="hub-row"><button type="button" data-do="drive">انزل بنفسك</button><button type="button" data-do="leave">القائمة</button><button type="button" data-do="reset">من الأول</button></div>`
    : `<button type="button" class="next" data-do="drive">انزل الشغل</button><div class="hub-row"><button type="button" data-do="rest">عدّي اليوم</button><button type="button" data-do="garage">جهّز المركبة</button></div><div class="hub-row"><button type="button" data-do="leave">القائمة</button><button type="button" data-do="reset">من الأول</button></div>`;
  host.innerHTML = `<div class="story-hub legend">${head(state)}<div class="hub-body">${target(state)}${firm}${ledger(state)}${today}${road(state)}</div>${main}</div>`;
  host.querySelectorAll<HTMLElement>("[data-buy]").forEach((el) => el.addEventListener("click", () => act({ buy: Number(el.dataset.buy) })));
  host.querySelectorAll<HTMLElement>("[data-do]").forEach((el) =>
    el.addEventListener("click", () => {
      // A thousand days are not wiped by one press.
      if (el.dataset.do === "reset" && !el.classList.contains("is-sure")) {
        el.classList.add("is-sure");
        el.textContent = "متأكد؟ هيتمسح";
        return;
      }
      act(el.dataset.do as "drive" | "rest" | "skip" | "rise" | "garage" | "leave" | "reset");
    }),
  );
}
