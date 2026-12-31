import assert from "node:assert/strict";
import { test } from "node:test";
import { FIRM_EVENTS, ROAD_EVENTS, STAGE_EVENTS } from "./legend-events.ts";
import { LAST_DAY, LEGEND_SCENES, STAGES, answer, buyLevel, driveDay, eventNow, isFirm, levelPrice, moneyText, newLegend, nextLegendScene, passDays, readLegend, rise, stageOf, toNext, type LegendState } from "./legend.ts";

const dice = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const good = { drops: 99, money: 1e9, clean: 99, tip: 999 };

/** An ordinary player: drives for a living, then buys the cheapest thing up to a point. */
function live(seed: number, depth: number, stop = () => false) {
  const rand = dice(seed);
  let state = newLegend();
  const stages = [stageOf(state).id];
  for (let turn = 0; !state.crown && turn < 5000 && !stop(); turn++) {
    const scene = nextLegendScene(state);
    if (scene) {
      state = { ...state, seen: [...state.seen, scene.id] };
      continue;
    }
    const event = eventNow(state);
    if (event) {
      state = answer(state, event.choices[rand() < 0.6 ? 0 : 1]!, rand).state;
      continue;
    }
    if (toNext(state).ready) {
      state = rise(state)!;
      stages.push(stageOf(state).id);
      continue;
    }
    if (isFirm(state)) {
      const open = [0, 1, 2, 3].filter((i) => state.levels[i]! < depth && levelPrice(state, i)! <= state.cash);
      const pick = open.sort((a, b) => levelPrice(state, a)! - levelPrice(state, b)!)[0];
      state = pick === undefined ? passDays(state, 7, rand) : buyLevel(state, pick)!;
      continue;
    }
    const made = stageOf(state).base * (0.8 + rand() * 0.5);
    state = driveDay(state, { wallet: state.cash + made, made, drops: 5, fuel: 5, body: 80, tally: good }, rand);
  }
  return { state, stages };
}

test("the way has the sixteen stages in order, each larger than the last", () => {
  assert.deepEqual(STAGES.map((stage) => stage.id), ["bicycle", "cargo", "scooter", "tuk", "german", "rental", "showroom", "import", "assembly", "maker", "export", "egypt", "africa", "world", "mines", "king"]);
  for (let i = 1; i < STAGES.length; i++) assert.ok(STAGES[i]!.target > STAGES[i - 1]!.target);
  assert.deepEqual(STAGES.slice(0, 5).map((stage) => stage.ride), ["bicycle", "cargo", "scooter", "tuk", "car"]);
});

test("an ordinary player takes the crown around day one thousand", () => {
  for (const [seed, depth] of [[5, 7], [77, 7], [5, 4], [9, 5]] as const) {
    const { state } = live(seed, depth);
    assert.ok(state.crown > LAST_DAY * 0.75 && state.crown < LAST_DAY * 1.15, `${seed}/${depth}: ${state.crown}`);
    for (const scene of LEGEND_SCENES) if (/^s\d/.test(scene.id)) assert.ok(state.seen.includes(scene.id), scene.id);
  }
});

test("days stop for an event, and the event waits through a save", () => {
  const rand = dice(3);
  let state: LegendState = { ...newLegend(), seen: LEGEND_SCENES.map((scene) => scene.id) };
  while (!state.event) state = passDays(state, 7, rand);
  assert.equal(passDays(state, 7, rand).day, state.day);
  assert.equal(eventNow(readLegend(JSON.stringify(state))!)!.id, state.event);
});

test("every event can be read and answered, and money never goes below nothing", () => {
  const all = [...ROAD_EVENTS, ...FIRM_EVENTS, ...Object.values(STAGE_EVENTS).flat()];
  assert.equal(new Set(all.map((event) => event.id)).size, all.length);
  assert.deepEqual(Object.keys(STAGE_EVENTS), STAGES.map((stage) => stage.id));
  for (const event of all) for (const choice of event.choices) {
    assert.ok(event.choices.length === 2 && choice.label && choice.result, event.id);
    for (const roll of [0, 0.99]) assert.ok(answer(newLegend(), choice, () => roll).state.cash >= 0, event.id);
  }
});

test("large sums are said in words", () => {
  assert.equal(moneyText(5000), "٥٬٠٠٠ ج");
  assert.equal(moneyText(3.5e6), "٣٫٥ مليون ج");
  assert.equal(moneyText(5.2e11), "٥٢٠ مليار ج");
});

test("a save comes back the same, and a broken one starts nothing", () => {
  const { state } = live(5, 5);
  assert.deepEqual(readLegend(JSON.stringify(state)), state);
  assert.equal(readLegend("{no"), null);
  assert.equal(readLegend('{"day":4,"stage":99}')!.stage, STAGES.length - 1);
});
