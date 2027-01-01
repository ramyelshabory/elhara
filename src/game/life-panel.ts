import type { DriverPreset } from "./profile.ts";
import { arabic } from "./service-menu.ts";
import { LIFE, goalText, nextLife, type LifeState } from "./life.ts";

const stageName = (step: number, of: number) => `المرحلة ${arabic(step + 1)} من ${arabic(of)}`;

/** The home grows with each step: a room on a roof, then floors, balconies, a garden and a car at the door. */
export function home(at: number, shirt: number) {
  const step = Math.round((at * 5) / 11);
  const color = `#${shirt.toString(16).padStart(6, "0")}`;
  const sky = ["#5b6b8c", "#7f9bc0", "#8fc1de", "#9fd3ec", "#ffd9a0", "#ffc27a"][step]!;
  const wall = ["#a98767", "#c9a27a", "#dcb98c", "#ecd2a6", "#f6e6c8", "#fff6e2"][step]!;
  const floors = [1, 1, 2, 3, 3, 2][step]!;
  const wide = [58, 84, 96, 108, 124, 176][step]!;
  const left = 160 - wide / 2;
  const top = 118 - floors * 28;
  const panes = Array.from({ length: floors }, (_, floor) =>
    Array.from({ length: Math.floor(wide / 28) }, (_, i) => {
      const x = left + 10 + i * 28;
      const y = top + 8 + floor * 28;
      return `<rect x="${x}" y="${y}" width="13" height="13" rx="1.5" fill="${step > 0 ? "#ffe7a3" : "#46566e"}" stroke="#5a4330"/>${step > 1 ? `<path d="M${x - 2} ${y + 17}h17" stroke="${color}" stroke-width="3"/>` : ""}`;
    }).join(""),
  ).join("");
  const tree = (x: number, size: number) => `<path d="M${x} 118v-${size}" stroke="#6b4a2c" stroke-width="4"/><circle cx="${x}" cy="${118 - size}" r="${size * 0.6}" fill="#4f9a4a"/>`;
  return (
    `<svg viewBox="0 0 320 140" role="img" aria-label="بيت السواق دلوقتي"><rect width="320" height="140" fill="${sky}"/>` +
    `<circle cx="274" cy="28" r="13" fill="#fff3c4"/>` +
    `<path d="M0 118V84h26V70h24v20h22V76h30v42zM320 118V80h-22V66h-26v26h-24v26z" fill="#000" opacity=".16"/>` +
    `<rect y="118" width="320" height="22" fill="${step > 3 ? "#7fae62" : "#6d6660"}"/>` +
    (step === 0 ? `<rect x="112" y="92" width="96" height="26" fill="#8d6e55"/><path d="M214 92V66h16v26z" fill="#8a9099"/>` : "") +
    `<g${step === 0 ? ` transform="translate(0 -26)"` : ""}><rect x="${left}" y="${top}" width="${wide}" height="${floors * 28}" fill="${wall}" stroke="#5a4330" stroke-width="1.5"/>` +
    `<rect x="${left - 4}" y="${top - 5}" width="${wide + 8}" height="6" fill="${color}"/>${panes}</g>` +
    (step > 4 ? `<path d="M${left - 10} ${top}l34 -26h${wide - 48}l34 26z" fill="#b5533a"/><path d="M134 ${top}V${top - 38}h52V${top}z" fill="${wall}"/><path d="M126 ${top - 36}l34 -20l34 20z" fill="#b5533a"/><rect x="152" y="${top - 28}" width="16" height="16" rx="8" fill="#ffe7a3" stroke="#5a4330"/>` : "") +
    (step > 0 ? `<rect x="153" y="100" width="15" height="18" rx="2" fill="#6b3f1f"/>` : "") +
    (step > 1 ? tree(left - 22, 20) : "") +
    (step > 3 ? tree(left + wide + 20, 26) + `<path d="M${left - 44} 118h${wide + 88}" stroke="#fff" stroke-width="3" stroke-dasharray="4 5"/>` : "") +
    (step > 4 ? `<rect x="24" y="106" width="46" height="13" rx="5" fill="${color}"/><path d="M34 106l6-9h16l7 9z" fill="${color}"/><circle cx="35" cy="120" r="5" fill="#222"/><circle cx="59" cy="120" r="5" fill="#222"/>` : "") +
    `</svg>`
  );
}

const need = (state: LifeState, id: string, wallet: number) => {
  const next = nextLife(state, id, wallet);
  if (!next) return "وصل للقمة";
  if (next.ready) return "الخطوة الجاية جاهزة!";
  return `ناقص ${[next.drops ? `${arabic(next.drops)} توصيلة` : "", next.money ? `${arabic(next.money)} ج` : "", next.open ? (next.open === 1 ? "هدف" : next.open === 2 ? "هدفين" : `${arabic(next.open)} أهداف`) : ""].filter(Boolean).join(" و")}`;
};

/** Everything the next step asks for, each with how far it has come. */
export function goalList(state: LifeState, id: string, wallet: number) {
  const next = nextLife(state, id, wallet);
  if (!next) return "";
  const line = (text: string, now: number, goal: number) => `<div class="${now >= goal ? "is-done" : ""}" style="--share:${Math.round((Math.min(now, goal) / Math.max(1, goal)) * 100)}%"><b>${now >= goal ? "✓ " : ""}${text}</b><span>${arabic(Math.min(now, goal))} / ${arabic(goal)}</span></div>`;
  return (
    `<div class="life-goals">${line("توصيلات من أول الرحلة", state[id]!.drops, next.step.drops)}` +
    next.goals.map((goal) => line(`${goalText(goal)}`, goal.now, goal.amount)).join("") +
    `${line("فلوس في الجيب", wallet, next.step.price)}</div>`
  );
}

/** The short card under the drivers. */
export function lifeCard(state: LifeState, driver: DriverPreset, wallet: number) {
  const { step } = state[driver.id]!;
  const now = LIFE[driver.id]![step]!;
  const ready = nextLife(state, driver.id, wallet)?.ready;
  return (
    `<button type="button" class="life-card${ready ? " is-ready" : ""}"><i aria-hidden="true">${now.icon}</i><span><b>رحلة كفاح ${driver.name}</b>` +
    `<small>${stageName(step, LIFE[driver.id]!.length)}: ${now.title} | ${need(state, driver.id, wallet)}</small></span><em aria-hidden="true">‹</em></button>`
  );
}

export function drawLife(host: HTMLElement, state: LifeState, driver: DriverPreset, wallet: number, atMenu: boolean, act: (what: "climb" | "close" | "work" | { film: number }) => void) {
  const mine = state[driver.id]!;
  const steps = LIFE[driver.id]!;
  const now = steps[mine.step]!;
  const next = nextLife(state, driver.id, wallet);
  const rows = steps
    .map((step, i) => {
      const done = i <= mine.step;
      const small = done ? step.story : `${arabic(step.drops)} توصيلة | ${arabic(step.price)} ج${step.goals.length ? ` | ${step.goals.map(goalText).join("، ")}` : ""}`;
      return `<li class="${i === mine.step ? "is-now" : done ? "is-done" : "is-locked"}"><span class="icon" aria-hidden="true">${done ? step.icon : "🔒"}</span><div><b>${step.title}</b><small>${small}</small></div>${step.perk ? `<em>${step.perk}</em>` : ""}${done && i ? `<button type="button" data-replay="${i}" aria-label="اتفرج على فيلم ${step.title}">▶</button>` : ""}</li>`;
    })
    .join("");
  host.innerHTML =
    `<div class="garage-card life"><header><div><b>رحلة كفاح ${driver.name}</b><small>${stageName(mine.step, steps.length)} | ${arabic(mine.drops)} توصيلة</small></div><strong>${arabic(wallet)} ج</strong></header>` +
    `<div class="garage-body"><div class="life-now"><div>${home(mine.step, driver.shirt)}<p class="story">${now.icon} ${now.story}</p></div>` +
    (next ? `<div><p class="label">عشان توصل لـ «${next.step.title}»</p>${goalList(state, driver.id, wallet)}</div>` : "") +
    `</div><ul>${rows}</ul></div><div class="life-actions">` +
    (next?.ready ? `<button type="button" class="collect" data-climb>اطلع خطوة: ${next.step.title} | ${arabic(next.step.price)} ج</button>` : "") +
    (atMenu && next && !next.ready ? `<button type="button" class="collect" data-work>جهّز وردية مع ${driver.name}</button>` : "") +
    `<button type="button" class="close" data-close>تمام، ارجع</button></div></div>`;
  host.querySelector("[data-climb]")?.addEventListener("click", () => act("climb"));
  host.querySelectorAll<HTMLElement>("[data-replay]").forEach((el) => el.addEventListener("click", () => act({ film: Number(el.dataset.replay) })));
  host.querySelector("[data-work]")?.addEventListener("click", () => act("work"));
  host.querySelector("[data-close]")!.addEventListener("click", () => act("close"));
}
