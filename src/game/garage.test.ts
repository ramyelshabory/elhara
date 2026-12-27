import assert from "node:assert/strict";
import { test } from "node:test";
import { crossedStage, stageFor, TUK_LADDER } from "./garage.ts";

test("stage target climbs with the wallet", () => {
  assert.equal(stageFor(0).level, 1);
  assert.equal(stageFor(0).goal, 150);
  assert.equal(stageFor(150).level, 2);
  assert.equal(stageFor(150).goal, 320);
  assert.equal(stageFor(1000).done, true);
});

test("a fare that passes the target counts as a cleared stage", () => {
  assert.equal(crossedStage(140, 170), true);
  assert.equal(crossedStage(40, 80), false);
});

test("the last thousand still counts as a cleared stage", () => {
  assert.equal(crossedStage(980, 1040), true);
  assert.equal(crossedStage(1040, 1200), false);
});

test("each tuk upgrade costs the stage you just cleared", () => {
  assert.deepEqual(
    TUK_LADDER.map((tuk) => tuk.price),
    [0, 150, 320, 600],
  );
});
