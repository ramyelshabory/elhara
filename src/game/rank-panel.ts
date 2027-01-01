import type { DriverPreset } from "./profile.ts";
import { RANKS, missingText, rankName, rankOf, type Standing } from "./rank.ts";
import { arabic } from "./service-menu.ts";

const hex = (color: number) => `#${color.toString(16).padStart(6, "0")}`;
const girl = (driver: DriverPreset) => driver.gender === "girl";

/** One line on the journey page: who he is now, and what is left to the next one. */
export function rankStrip(at: Standing, driver: DriverPreset) {
  const { level, rank, next, missing } = rankOf(at);
  const words = next ? `عشان تبقى ${rankName(next, girl(driver))}: ناقصك ${missingText(missing!)}` : "وصلت لأعلى رتبة في البلد";
  return (
    `<button type="button" class="life-card rank-strip" style="--rank:${hex(rank.color)}"><i aria-hidden="true">${rank.icon}</i><span><b>${driver.name} | ${rankName(rank, girl(driver))}</b><small>${words}</small>` +
    `<u aria-hidden="true">${RANKS.map((_, i) => `<s class="${i < level ? "is-on" : ""}"></s>`).join("")}</u></span><em aria-hidden="true">‹</em></button>`
  );
}

/** The whole ladder, with every condition and how far it has come. */
export function drawRanks(host: HTMLElement, at: Standing, driver: DriverPreset, act: (what: "close" | { film: number }) => void) {
  const { level, rank, next, missing } = rankOf(at);
  const line = (text: string, now: number, goal: number) =>
    `<div class="${now >= goal ? "is-done" : ""}" style="--share:${Math.round((Math.min(now, goal) / Math.max(1, goal)) * 100)}%"><b>${now >= goal ? "✓ " : ""}${text}</b><span>${arabic(Math.min(now, goal))} / ${arabic(goal)}</span></div>`;
  const rows = RANKS.map((item, i) => {
    const on = i < level;
    const small = on ? item.film.story : missingText({ life: item.life, fame: item.fame, garage: "" }).replace("خطوات في رحلة كفاح", "خطوات كفاح").replace("خطوة في رحلة كفاح", "خطوة كفاح") + (item.garage ? ` | جراج مستوى ${arabic(item.garage)}` : "");
    return `<li class="${i === level - 1 ? "is-now" : on ? "is-done" : "is-locked"}"><span class="icon" aria-hidden="true">${item.icon}</span><div><b>${rankName(item, girl(driver))}</b><small>${small}</small></div><em>${item.perk}</em>${on && i > 0 ? `<button type="button" data-replay="${i}" aria-label="شوف فيلم ${item.name}">🎬</button>` : ""}</li>`;
  }).join("");
  host.innerHTML =
    `<div class="garage-card life ranks" style="--rank:${hex(rank.color)}"><header><div><b>${rank.icon} ${rankName(rank, girl(driver))}</b><small>الرتبة ${arabic(level)} من ${arabic(RANKS.length)} | الرتبة مابتنزلش أبداً</small></div></header>` +
    `<div class="garage-body">` +
    (next
      ? `<div><p class="label">عشان ${driver.name} ${girl(driver) ? "تبقى" : "يبقى"} ${rankName(next, girl(driver))}</p><div class="life-goals">${line("خطوات رحلة كفاح", at.lifeStep, next.life)}${line("الشهرة", at.reputation, next.fame)}${next.garage ? line(missing!.garage || "الجراج", at.garage, next.garage) : ""}</div>` +
        `<p class="rank-note">الخطوات لكل سواق لوحده، والشهرة والجراج مشتركين بينهم كلهم.</p></div>`
      : "") +
    `<ul>${rows}</ul></div><div class="life-actions"><button type="button" class="close" data-close>تمام، ارجع</button></div></div>`;
  host.querySelectorAll<HTMLElement>("[data-replay]").forEach((el) => el.addEventListener("click", () => act({ film: Number(el.dataset.replay) })));
  host.querySelector("[data-close]")!.addEventListener("click", () => act("close"));
}
