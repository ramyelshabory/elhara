import assert from "node:assert/strict";
import { test } from "node:test";
import { DEBT, SCENES, canChoose, dayPlan, endDay, endScene, newStory, nextScene, payDebt, readStory, storyGains, type StoryState } from "./story.ts";

const tally = { drops: 9, money: 900, clean: 9, tip: 900 };
/** Plays every scene that is waiting, always with the choice at `pick`. */
function talk(state: StoryState, pick: number) {
  const played: string[] = [];
  for (let scene = nextScene(state); scene; scene = nextScene(state)) {
    played.push(scene.id);
    const open = scene.choices?.filter((choice) => canChoose(state.wallet, choice));
    state = endScene(state, scene, open?.[Math.min(pick, open.length - 1)]);
    assert.ok(played.length < 20);
  }
  return { state, played };
}
const work = (state: StoryState, made: number, met = true) =>
  endDay(state, { wallet: state.wallet + made, earned: state.earned + made, made, fuel: 5, body: 80, tally: met ? tally : { drops: 0, money: 0, clean: 0, tip: 0 } });

test("the first day tells how he lost the job, and the second opens chapter two", () => {
  const first = talk(newStory(), 0);
  assert.deepEqual(first.played, ["fired", "home", "car"]);
  assert.equal(first.state.wallet, 300);
  const next = work(first.state, 400);
  assert.equal(next.wallet, 300 + 400 + 80 - 80);
  assert.equal(next.fuel, 20);
  assert.deepEqual(talk(next, 0).played, ["first-night"]);
});

test("a working week clears the debt before its time, whatever he chooses", () => {
  for (const pick of [0, 1, 2]) {
    let { state } = talk(newStory(), pick);
    while (state.debt && state.day < 30) {
      state = work(state, 480);
      state = talk(state, pick).state;
      state = payDebt(state, 1e9);
    }
    assert.ok(state.day <= 9, String(state.day));
    assert.ok(!state.flags.includes("late"));
    assert.ok(talk(state, pick).played.includes("paid-off"));
  }
});

test("a late debt grows by a tenth and gets three more days", () => {
  let state: StoryState = { ...newStory(), day: 8 };
  state = work(state, 0, false);
  assert.equal(state.debt, Math.round(DEBT * 1.1));
  assert.equal(state.due, 11);
  assert.equal(state.wallet, 0);
  assert.ok(talk(state, 0).played.includes("overdue"));
});

test("paying never takes more than he has or owes", () => {
  assert.deepEqual([payDebt({ ...newStory(), wallet: 50 }, 200).debt, payDebt({ ...newStory(), wallet: 9000 }, 1e9).wallet], [DEBT - 50, 9000 - DEBT]);
});

test("the choices matter on the road", () => {
  const suit: StoryState = { ...newStory(), flags: ["suit", "english"], rep: 5 };
  assert.ok(Math.abs(storyGains(suit, true).tip - 0.6) < 1e-9);
  assert.ok(Math.abs(storyGains(suit, false).fare - 0.05) < 1e-9);
  assert.equal(dayPlan({ ...suit, day: 4 }).rival, true);
  assert.equal(dayPlan({ ...suit, day: 4, flags: ["deal"] }).rival, false);
});

test("a save comes back the same, and a broken one starts nothing", () => {
  const state = work(talk(newStory(), 0).state, 300);
  assert.deepEqual(readStory(JSON.stringify(state)), state);
  assert.equal(readStory("{no"), null);
  assert.equal(readStory(null), null);
  assert.equal(new Set(SCENES.map((scene) => scene.id)).size, SCENES.length);
});
