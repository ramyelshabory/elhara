import assert from "node:assert/strict";
import { test } from "node:test";
import { STEPS, isStep, stepFrom, stepsFor, swipeOf } from "./menu-steps.ts";

test("five screens one after another, and back to the start", () => {
  const way: string[] = ["home"];
  for (let i = 0; i < 5; i++) way.push(stepFrom(way.at(-1)!, 1, 2));
  assert.deepEqual(way, ["home", ...STEPS.map((step) => step.id)]);
  assert.equal(stepFrom("ready", 1, 2), "ready");
  for (let i = 0; i < 5; i++) way.push(stepFrom(way.at(-1)!, -1, 2));
  assert.deepEqual(way.slice(5), ["ready", "shift", "road", "who", "ride", "home"]);
});
test("what is still locked is stepped over", () => {
  assert.deepEqual(stepsFor(1).map((step) => step.id), ["ride", "shift", "ready"]);
  assert.equal(stepFrom("ride", 1, 1), "shift");
  assert.equal(stepFrom("shift", -1, 1), "ride");
});
test("a side page leads back to the start", () => {
  assert.ok(!isStep("garage") && isStep("road"));
  assert.equal(stepFrom("garage", -1, 2), "home");
});
test("only a clear sideways pull turns the page", () => {
  assert.equal(swipeOf(20, 0), 0);
  assert.equal(swipeOf(80, 70), 0);
  assert.equal(swipeOf(80, 10), 1);
  assert.equal(swipeOf(-80, 10), -1);
});
