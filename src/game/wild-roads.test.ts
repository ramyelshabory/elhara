import assert from "node:assert/strict";
import { test } from "node:test";
import { caught, dirtGrip, fitsRoad, inCanal, onPlanks, passedMark, wayFits } from "./wild-roads.ts";

test("the track holds less than asphalt, and its wet edge much less", () => {
  assert.equal(dirtGrip(0, 4, false), 0.85);
  assert.equal(dirtGrip(-3.5, 4, false), 0.65);
  assert.equal(dirtGrip(3.5, 4, false), 0.85);
  assert.equal(dirtGrip(-3.5, 4, true), 1);
});
test("only the left edge ends in the water, and never on a bridge", () => {
  assert.ok(inCanal(-5, 4, false) && !inCanal(-4.5, 4, false) && !inCanal(5, 4, false) && !inCanal(-5, 4, true));
  assert.ok(onPlanks(349.5, 1500) && !onPlanks(360, 1500) && onPlanks(1500 + 700, 1500));
});
test("the wide ones stay off the track, by any way", () => {
  assert.ok(!fitsRoad("ezba", "bus") && !fitsRoad("ezba", "micro") && fitsRoad("ezba", "suv") && fitsRoad("country", "bus"));
  assert.ok(!wayFits(["ezba", "nile"], "car") && wayFits(["ezba", "nile"], "tuk"));
});
test("a gate is passed once, going forward", () => {
  assert.equal(passedMark(99, 101, [0.1, 0.5], 1000), 0);
  assert.equal(passedMark(101, 103, [0.1, 0.5], 1000), -1);
  assert.equal(passedMark(101, 99, [0.1], 1000), -1);
  assert.equal(passedMark(999, 1001, [0], 1000), 0);
  assert.ok(caught(20) && !caught(9.5));
});
