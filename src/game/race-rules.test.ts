import assert from "node:assert/strict";
import { test } from "node:test";
import { bestStorageKey, chaseBoost, nitroTop, personaAt, racePlace, rivalCruise, PERSONAS } from "./race-rules.ts";

test("last place stays last when finished rivals wrap behind", () => {
  const rivals = Array.from({ length: 7 }, () => ({ along: 390, done: true }));
  assert.equal(racePlace(402, rivals), 8);
});

test("only rivals actually ahead count during the lap", () => {
  assert.equal(racePlace(100, [{ along: 140 }, { along: 90 }]), 2);
});

test("best time is stored separately for each vehicle", () => {
  assert.notEqual(bestStorageKey("hara", 1, "car-super"), bestStorageKey("hara", 1, "bike-hara"));
  assert.notEqual(bestStorageKey("corniche", 2, "tuk-load"), bestStorageKey("corniche", 1, "tuk-load"));
});

test("a clean driver is faster than every rival, even on hard", () => {
  for (const level of ["easy", "normal", "hard"] as const) {
    for (let index = 0; index < 7; index++) {
      assert.ok(rivalCruise(9.2, level, index) < 9.2);
    }
  }
});

test("every rival has a different name", () => {
  const names = PERSONAS.map((persona) => persona.name);
  assert.equal(new Set(names).size, 7);
  assert.equal(personaAt(7).name, PERSONAS[0]!.name);
});

test("nitro lifts the speed cap only while it is firing", () => {
  assert.equal(nitroTop(10, false), 10);
  assert.ok(nitroTop(10, true) > 10);
});

test("only rivals left behind speed up, and hard rivals push the most", () => {
  assert.equal(chaseBoost(-10, "hard"), 1);
  assert.equal(chaseBoost(3, "hard"), 1);
  assert.ok(chaseBoost(60, "hard") > chaseBoost(60, "easy"));
  assert.ok(chaseBoost(500, "hard") < 1.1);
});
