import assert from "node:assert/strict";
import { test } from "node:test";
import { driveFactor, fareClock, fuelCost, repairCost, stageReward, jobPace } from "./service.ts";

test("a new customer gets a fresh clock that grows with the trip", () => {
  assert.ok(fareClock(120) > fareClock(70));
  assert.ok(fareClock(70) >= 40);
});

test("a worse tuk costs more to fix and fill", () => {
  assert.ok(repairCost(20) > repairCost(80));
  assert.ok(fuelCost(10) > fuelCost(90));
});

test("an empty tank crawls and a stage pays a reward", () => {
  assert.ok(driveFactor(0, 100) < driveFactor(100, 100));
  assert.equal(stageReward(1), 70);
  assert.ok(stageReward(3) > stageReward(1));
});

test("a loaded cargo trike is slower than an empty one, and a tuk is never held back", () => {
  assert.ok(jobPace("cargo", true) < jobPace("cargo", false));
  assert.equal(jobPace("tuk", true), 1);
});
