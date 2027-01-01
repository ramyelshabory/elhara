import assert from "node:assert/strict";
import { test } from "node:test";
import { LIFE, climb, countLife, goalText, lifeGains, nextLife, readLife } from "./life.ts";
import { DRIVERS } from "./profile.ts";
import { STEAL_CHANCE, pickPrey, rivalWins } from "./rival.ts";

const meet = (life: ReturnType<typeof readLife>, id: string) => {
  for (const goal of LIFE[id]![life[id]!.step + 1]!.goals) life[id]!.done[goal.kind] = goal.amount;
};

test("each driver has a story of twelve steps, and climbs it with trips, goals and money", () => {
  for (const { id } of DRIVERS) {
    const steps = LIFE[id]!;
    assert.equal(steps.length, 12);
    assert.equal(new Set(steps.map((step) => step.title)).size, 12);
    steps.forEach((step, i) => {
      assert.equal(new Set(step.goals.map((goal) => goal.kind)).size, i === 0 ? 0 : i > 4 ? 3 : 2, `${id} ${i}`);
      for (const goal of step.goals) assert.ok(goal.amount > 0 && goalText(goal).length > 5);
      if (i) assert.ok(step.price > steps[i - 1]!.price && step.drops > steps[i - 1]!.drops);
    });
    let life = readLife(null);
    assert.equal(climb(life, id, 1e6), null);
    life[id]!.drops = 500;
    assert.equal(climb(life, id, 1e6), null);
    meet(life, id);
    assert.equal(climb(life, id, 199), null);
    let wallet = 1e5;
    for (let i = 0; i < 11; i++) {
      meet(life, id);
      ({ life, wallet } = climb(life, id, wallet)!);
      assert.deepEqual(life[id]!.done, {});
    }
    assert.equal(nextLife(life, id, wallet), null);
    const gains = lifeGains(life, id);
    assert.ok(Object.values(gains).some((value) => value >= 0.1), id);
    assert.deepEqual(readLife(JSON.stringify(life)), life);
  }
});

test("a goal is celebrated once, and a road counts once", () => {
  const life = readLife(null);
  const goal = LIFE.d2![1]!.goals.find((one) => one.kind === "five")!;
  for (let i = 1; i < goal.amount; i++) assert.equal(countLife(life, "d2", "five"), null);
  assert.deepEqual(countLife(life, "d2", "five"), goal);
  assert.equal(countLife(life, "d2", "five"), null);
  assert.equal(countLife(life, "d2", "guest"), null);
  life.d6!.step = 6;
  for (const road of ["hara", "hara", "nile"]) countLife(life, "d6", "roads", road);
  assert.equal(life.d6!.done.roads, 2);
});

test("whoever climbed the old six steps keeps the place, the trips and the gains", () => {
  const old = JSON.stringify({ d1: { step: 3, drops: 61 }, d3: { step: 5, drops: 200 } });
  const life = readLife(null, old);
  assert.equal(LIFE.d1![life.d1!.step]!.title, "شقة تمليك في الحي");
  assert.equal(life.d1!.drops, 61);
  assert.equal(LIFE.d3![life.d3!.step]!.title, "بيت بجنينة للأحفاد");
  assert.ok(lifeGains(life, "d1").fare >= 0.08);
  assert.equal(readLife(JSON.stringify(readLife(null)), old).d1!.step, 0);
});

test("a broken life save starts over", () => {
  assert.deepEqual(readLife("{no"), readLife(null));
  assert.equal(readLife('{"d1":{"step":99,"drops":-4}}').d1!.step, 11);
});

test("the rival takes half, and never the one the player is about to reach", () => {
  assert.equal(STEAL_CHANCE, 0.5);
  assert.deepEqual([rivalWins(0.49), rivalWins(0.5)], [true, false]);
  assert.equal(pickPrey([5, 30, 44], [false, false, false]), 1);
  assert.equal(pickPrey([5, 30, 44], [false, true, false]), 2);
  assert.equal(pickPrey([-20, 3], [false, false]), -1);
});
