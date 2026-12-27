import assert from "node:assert/strict";
import { test } from "node:test";
import { crossedStage, stageFor, TUK_LADDER } from "./garage.ts";

test("stage target climbs with the wallet", () => {
  assert.equal(stageFor(0).level, 1);
  assert.equal(stageFor(0).goal, 400);
  assert.equal(stageFor(400).level, 2);
  assert.equal(stageFor(400).goal, 1200);
  assert.equal(stageFor(6000).done, true);
});

test("a fare that passes the target counts as a cleared stage", () => {
  assert.equal(crossedStage(350, 450), true);
  assert.equal(crossedStage(40, 80), false);
});

test("the last stage still counts as a cleared stage", () => {
  assert.equal(crossedStage(5900, 6100), true);
  assert.equal(crossedStage(6100, 7000), false);
});

test("each tuk upgrade costs the stage you just cleared", () => {
  assert.deepEqual(
    TUK_LADDER.map((tuk) => tuk.price),
    [0, 300, 900, 2200],
  );
});
