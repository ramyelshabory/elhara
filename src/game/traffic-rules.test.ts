import assert from "node:assert/strict";
import { test } from "node:test";
import { boxGap, boxPush, loopGap } from "./traffic-rules.ts";

test("a car ahead stops the player instead of letting it through", () => {
  const push = boxPush(-2, 0.1, 2.6, 1.3);
  assert.ok(push);
  assert.ok(push.along < 0);
  assert.equal(push.side, 0);
});

test("a side touch pushes the player sideways", () => {
  const push = boxPush(0.4, 1.1, 2.6, 1.3);
  assert.ok(push);
  assert.equal(push.along, 0);
  assert.ok(push.side > 0);
});

test("cars that do not touch leave the player alone", () => {
  assert.equal(boxPush(5, 0, 2.6, 1.3), null);
  assert.equal(boxPush(0, 2, 2.6, 1.3), null);
  assert.ok(boxGap(0, 2, 2.6, 1.3) > 0.6);
  assert.equal(boxGap(0, 1, 2.6, 1.3), 0);
});

test("distance ahead works across the finish line", () => {
  assert.equal(loopGap(740, 10, 750), 20);
  assert.equal(loopGap(10, 740, 750), -20);
});
