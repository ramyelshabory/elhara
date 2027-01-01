import assert from "node:assert/strict";
import { test } from "node:test";
import { closePassPay } from "./fare-rules.ts";
import { CHOICE_KEYS } from "./look.ts";
import { TEMPOS, TEMPO_KEY, clockAt, paceOf, readTempo, targetAt } from "./tempo.ts";

test("three speeds: the one there was, and each of the others a fifth slower", () => {
  assert.equal(TEMPOS.length, 3);
  assert.equal(TEMPOS[0].pace, 1);
  for (let i = 1; i < TEMPOS.length; i++) assert.ok(Math.abs(TEMPOS[i]!.pace / TEMPOS[i - 1]!.pace - 0.8) < 1e-9);
});

test("whoever never chose keeps the speed he knows", () => {
  assert.equal(readTempo(null), "fast");
  assert.equal(readTempo("rocket"), "fast");
  assert.equal(readTempo("calm"), "calm");
  assert.ok((CHOICE_KEYS as readonly string[]).includes(TEMPO_KEY));
});

test("a slow vehicle has the same chance: more time, a smaller target, and the same tricks", () => {
  for (const { id, pace } of TEMPOS) {
    assert.equal(paceOf(id), pace);
    // The same road at the same share of the top speed takes the same share of the clock.
    assert.ok(Math.abs(600 / (10 * pace) / clockAt(100, pace) - 0.6) < 0.01);
    assert.equal(closePassPay(1, (9.5 * pace) / pace), 3);
  }
  assert.equal(clockAt(100, 1), 100);
  assert.equal(targetAt(1000, 1), 1000);
  assert.equal(targetAt(1000, 0.64), 640);
});
