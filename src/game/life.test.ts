import assert from "node:assert/strict";
import { test } from "node:test";
import { LIFE, climb, lifeGains, nextLife, readLife } from "./life.ts";
import { DRIVERS } from "./profile.ts";
import { STEAL_CHANCE, pickPrey, rivalWins } from "./rival.ts";

test("each driver has a story of six steps, and climbs it with trips and money", () => {
  for (const { id } of DRIVERS) {
    assert.equal(LIFE[id]!.length, 6);
    let life = readLife(null);
    assert.equal(climb(life, id, 1e6), null);
    life[id]!.drops = 500;
    assert.equal(climb(life, id, 599), null);
    let wallet = 1e5;
    for (let i = 0; i < 5; i++) ({ life, wallet } = climb(life, id, wallet)!);
    assert.equal(nextLife(life, id, wallet), null);
    assert.equal(wallet, 1e5 - 26700);
    const gains = lifeGains(life, id);
    assert.ok(Object.values(gains).some((value) => value >= 0.1), id);
    assert.deepEqual(readLife(JSON.stringify(life)), life);
  }
});

test("a broken life save starts over", () => {
  assert.deepEqual(readLife("{no"), readLife(null));
  assert.equal(readLife('{"d1":{"step":99,"drops":-4}}').d1!.step, 5);
});

test("the rival takes half, and never the one the player is about to reach", () => {
  assert.equal(STEAL_CHANCE, 0.5);
  assert.deepEqual([rivalWins(0.49), rivalWins(0.5)], [true, false]);
  assert.equal(pickPrey([5, 30, 44], [false, false, false]), 1);
  assert.equal(pickPrey([5, 30, 44], [false, true, false]), 2);
  assert.equal(pickPrey([-20, 3], [false, false]), -1);
});
