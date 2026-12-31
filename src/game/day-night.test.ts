import assert from "node:assert/strict";
import { test } from "node:test";
import { DAY_SECONDS, FIXED_HOUR, advanceHour, mixHex, nightAmount, skyAt, START_HOUR, isRush } from "./day-night.ts";

test("two minutes make one full day", () => {
  assert.equal(DAY_SECONDS, 120);
  assert.ok(Math.abs(advanceHour(10, 60) - 22) < 1e-9);
  assert.ok(Math.abs(advanceHour(10, 120) - 10) < 1e-9);
});

test("lamps are off by day and full at night", () => {
  assert.equal(nightAmount(FIXED_HOUR.day), 0);
  assert.equal(nightAmount(FIXED_HOUR.night), 1);
  assert.equal(nightAmount(2), 1);
});

test("nothing in the sky jumps from one moment to the next", () => {
  const step = 0.02;
  for (let hour = 0; hour < 24; hour += step) {
    const a = skyAt(hour);
    const b = skyAt(hour + step);
    assert.ok(Math.abs(a.light.power - b.light.power) < 0.06, `sun at ${hour}`);
    assert.ok(Math.abs(a.hemi - b.hemi) < 0.06, `ambient at ${hour}`);
    assert.ok(Math.abs(a.night - b.night) < 0.05, `night at ${hour}`);
    assert.ok(Math.abs(a.env - b.env) < 0.08, `reflections at ${hour}`);
  }
});

test("the sun and moon trade places only while both are dark", () => {
  for (const hour of [5.2, 19.4]) {
    assert.ok(skyAt(hour - 0.01).light.power < 0.02);
    assert.ok(skyAt(hour + 0.01).light.power < 0.02);
  }
  for (let hour = 0; hour < 24; hour += 0.25) assert.ok(skyAt(hour).light.y > 0.6);
});

test("colors mix channel by channel", () => {
  assert.equal(mixHex(0x000000, 0xffffff, 1), 0xffffff);
  assert.equal(mixHex(0x102030, 0x102030, 0.4), 0x102030);
});

test("the rush is in the morning and the afternoon, and a shift starts outside it", () => {
  assert.deepEqual([6.9, 7, 9.9, 10, 13.9, 14, 17.9, 18, 23, 31.5].map(isRush), [false, true, true, false, false, true, true, false, false, true]);
  assert.equal(isRush(START_HOUR), false);
});
