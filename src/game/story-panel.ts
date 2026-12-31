import { arabic } from "./service-menu.ts";
import { CAST, GOAL_PAY, canChoose, chapterOf, dayPlan, houseCost, type Choice, type PersonId, type Scene, type StoryState } from "./story.ts";
import { sceneArt } from "./story-art.ts";

/** The door to the story, at the top of the menu. */
export function storyCard(state: StoryState | null) {
  const small = !state ? "مدير بنك خسر شغله، ونزل يبدأ من الأول" : `الفصل ${arabic(chapterOf(state).n)} · اليوم ${arabic(state.day)} · ${state.debt ? `باقي عليك ${arabic(state.debt)} ج` : "الدين اتسدد"}`;
  return `<button type="button" class="story-card"><i aria-hidden="true">🎬</i><span><b>القصة: المدير</b><small>${small}</small></span><em aria-hidden="true">‹</em></button>`;
}

/** One line of a scene. After the last line come the choices, or the button to go on. */
export function drawScene(host: HTMLElement, scene: Scene, at: number, state: StoryState, act: { next: () => void; skip: () => void; choose: (choice?: Choice) => void; again: () => void }) {
  const line = scene.lines[at]!;
  const last = at === scene.lines.length - 1;
  const people = [...new Set(scene.lines.map((item) => item.who))].slice(0, 3) as PersonId[];
  const picks = last && scene.choices;
  host.innerHTML =
    `<div class="story-scene"><header><small>الفصل ${arabic(scene.chapter)}</small><b>${scene.title}</b>${last ? "" : `<button type="button" data-skip>تخطّي</button>`}</header>` +
    `<div class="art">${sceneArt(scene.place, people, line.who)}</div>` +
    `<div class="talk" role="status"><b>${CAST[line.who].name}</b><p>${line.text}</p><button type="button" data-again aria-label="اسمع الجملة تاني">🔊</button></div>` +
    (last && scene.note ? `<p class="note">${scene.note}</p>` : "") +
    (picks
      ? `<div class="picks">${picks.map((choice, i) => `<button type="button" data-choice="${i}"${canChoose(state, choice) ? "" : " disabled"}>${choice.label}</button>`).join("")}</div>`
      : `<button type="button" class="next" data-next>${last ? "كمّل" : "التالي"}</button>`) +
    `</div>`;
  host.querySelector("[data-skip]")?.addEventListener("click", act.skip);
  host.querySelector("[data-again]")!.addEventListener("click", act.again);
  host.querySelector("[data-next]")?.addEventListener("click", () => (last ? act.choose() : act.next()));
  host.querySelectorAll<HTMLElement>("[data-choice]").forEach((el) => el.addEventListener("click", () => {
      // What came of it stays on the screen until the player goes on.
      const choice = scene.choices![Number(el.dataset.choice)]!;
      const box = host.querySelector(".picks")!;
      box.innerHTML = `<p class="note">${choice.note}</p><button type="button" class="next">كمّل</button>`;
      box.querySelector("button")!.addEventListener("click", () => act.choose(choice));
    }));
}

export type HubAct = "drive" | "garage" | "leave" | "reset" | { pay: number };

/** The hero's desk between two days: the money, the debt, and what today asks for. */
export function drawHub(host: HTMLElement, state: StoryState, road: string, sky: string, act: (what: HubAct) => void) {
  const chapter = chapterOf(state);
  const plan = dayPlan(state);
  const left = state.due - state.day + 1;
  const row = (name: string, value: string, bad = false) => `<li><span>${name}</span><b${bad ? ` class="bad"` : ""}>${value}</b></li>`;
  const { last } = state;
  const ledger = last
    ? `<section><h3>حساب اليوم ${arabic(last.day)}</h3><ul>${row("مكسب الوردية", `+${arabic(last.made)} ج`)}${last.goal ? row("هدف اليوم اتحقق", `+${arabic(last.reward)} ج`) : row("هدف اليوم", "ما اتحققش")}${row("مصاريف البيت", `−${arabic(last.house)} ج`, true)}${last.fine ? row("غرامة تأخير على الدين", `+${arabic(last.fine)} ج`, true) : ""}</ul></section>`
    : "";
  const most = Math.min(state.wallet, state.debt);
  const debt = state.debt
    ? `<section><h3>الدين <small>${left > 1 ? `فاضل ${arabic(left)} أيام` : "النهارده آخر ميعاد"}</small></h3><p>عليك <b>${arabic(state.debt)} ج</b>. لو الميعاد عدّى بيزيد ١٠٪.</p>` +
      `<div class="pay">${most > 200 ? `<button type="button" data-pay="200">سدّد ${arabic(200)} ج</button>` : ""}<button type="button" data-pay="${most}"${most ? "" : " disabled"}>${most === state.debt ? "سدّد الدين كله" : most ? `سدّد كل اللي معاك · ${arabic(most)} ج` : "مفيش فلوس تسدد"}</button></div></section>`
    : `<section><h3>الدين اتسدد 🎉</h3><p>كارت رائد بيه في جيبك. الفصل التالت جاي في التحديث الجاي، ولحد ساعتها اشتغل وحوّش.</p></section>`;
  host.innerHTML =
    `<div class="story-hub"><header><div><small>الفصل ${arabic(chapter.n)}: ${chapter.title}</small><b>اليوم ${arabic(state.day)}</b></div><div class="purse"><b>${arabic(state.wallet)} ج</b><small>سمعة ${arabic(state.rep)}</small></div></header>` +
    `<div class="hub-body">${ledger}${debt}` +
    `<section><h3>النهارده</h3><ul>${row("المكان", road)}${row("الجو", sky)}${row("الهدف", plan.goal.text)}${row("مكافأة الهدف", `${arabic(GOAL_PAY)} ج وسمعة`)}${row("مصاريف البيت آخر اليوم", `${arabic(houseCost(state))} ج`)}${plan.rival ? row("خد بالك", "حمو نازل يخطف الزباين", true) : ""}</ul></section></div>` +
    `<button type="button" class="next" data-do="drive">انزل الشغل</button>` +
    `<div class="hub-row"><button type="button" data-do="garage">جهّز العربية</button><button type="button" data-do="leave">القائمة</button><button type="button" data-do="reset">ابدأ من الأول</button></div></div>`;
  host.querySelectorAll<HTMLElement>("[data-pay]").forEach((el) => el.addEventListener("click", () => act({ pay: Number(el.dataset.pay) })));
  host.querySelectorAll<HTMLElement>("[data-do]").forEach((el) =>
    el.addEventListener("click", () => {
      // Starting over wipes the story, so it takes a second press.
      if (el.dataset.do === "reset" && !el.classList.contains("is-sure")) {
        el.classList.add("is-sure");
        el.textContent = "متأكد؟ هيتمسح";
        return;
      }
      act(el.dataset.do as "drive" | "garage" | "leave" | "reset");
    }),
  );
}
