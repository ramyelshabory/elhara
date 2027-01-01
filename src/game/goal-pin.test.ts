import assert from "node:assert/strict";
import { test } from "node:test";
import { placePin } from "./goal-pin.ts";

test("the pin stands over the goal, and stays clear of the bars and pedals", () => {
  const ahead = placePin(0.1, 0.1, false);
  assert.equal(ahead.edge, null);
  assert.ok(Math.abs(ahead.left - 0.55) < 1e-9 && ahead.top > 0.3 && ahead.top < 0.62);
  assert.equal(placePin(0, 5, false).top, 0.3);
  assert.equal(placePin(0, -5, false).top, 0.62);
});

test("a goal out of view is shown at the side to turn to", () => {
  assert.equal(placePin(1.4, 0, false).edge, "right");
  assert.equal(placePin(-1.4, 0, false).edge, "left");
  // Behind the camera the projection is mirrored.
  assert.equal(placePin(0.3, 0, true).edge, "left");
});
