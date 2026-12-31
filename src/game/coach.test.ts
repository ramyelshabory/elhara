import assert from "node:assert/strict";
import test from "node:test";
import { LESSONS, coachHoldsClock, coachShare, coachStep, menuStage, type CoachStep, type CoachView } from "./coach.ts";

const still: CoachView = { speed: 0, steered: 0, near: false, riding: false, boarding: false, drops: 0, held: 0 };

test("the first ride is taught in order", () => {
  let step: CoachStep = "gas";
  const go = (see: Partial<CoachView>) => (step = coachStep(step, { ...still, ...see }));
  assert.equal(go({}), "gas");
  assert.equal(go({ speed: 4 }), "steer");
  assert.equal(go({ speed: 4, steered: 0.2 }), "steer");
  assert.equal(go({ speed: 6, steered: 0.6 }), "seek");
  assert.equal(go({ near: true }), "stop");
  assert.equal(go({ boarding: true, riding: true }), "board");
  assert.equal(go({ riding: true }), "ride");
  assert.equal(go({ riding: true, near: true }), "arrive");
  assert.equal(go({ drops: 1 }), "paid");
  assert.equal(go({ drops: 1, held: 2 }), "paid");
  assert.equal(go({ drops: 1, held: 6 }), "done");
  assert.equal(go({}), "done");
});

test("driving past the rider or the stop only goes one step back", () => {
  assert.equal(coachStep("stop", { ...still, speed: 9 }), "seek");
  assert.equal(coachStep("arrive", { ...still, riding: true }), "ride");
});

test("a new player who never steers still gets to the rider", () => {
  assert.equal(coachStep("steer", { ...still, near: true }), "stop");
});

test("the clock waits until the first fare", () => {
  for (const step of ["gas", "seek", "ride", "arrive"] as const) assert.ok(coachHoldsClock(step));
  assert.ok(!coachHoldsClock("paid"));
  assert.ok(!coachHoldsClock("done"));
});

test("every lesson has words for a finger and for a keyboard, and moves the bar forward", () => {
  for (const lesson of Object.values(LESSONS)) assert.ok(lesson.title && lesson.touch && lesson.keys);
  const shares = (["gas", "steer", "seek", "stop", "ride", "arrive", "paid"] as const).map(coachShare);
  assert.deepEqual(shares, [...shares].sort((a, b) => a - b));
});

test("the menu opens with progress and never closes on an old player", () => {
  assert.equal(menuStage(0, 0), 0);
  assert.equal(menuStage(1, 9), 1);
  assert.equal(menuStage(0, 30), 1);
  assert.equal(menuStage(5, 0), 2);
  assert.equal(menuStage(0, 900), 2);
});
