import assert from "node:assert/strict";
import { test } from "node:test";
import { CROSS, GO, LINE_BACK, SIGNAL_SPOKEN, SLOW, STOP, lightAt, nearSignal, paceToLine, placeSignals } from "./signals.ts";
import { CLIPS, clipName } from "./voice-clips.ts";

test("a light goes green, yellow, red, and comes round again", () => {
  assert.equal(lightAt(0, 0).light, "go");
  assert.equal(lightAt(0, GO + 0.1).light, "slow");
  assert.equal(lightAt(0, GO + SLOW + 0.1).light, "stop");
  assert.equal(lightAt(0, GO + SLOW + STOP + 0.1).light, "go");
  assert.ok(Math.abs(lightAt(0, GO - 4).left - 4) < 1e-9);
});

test("the street is never red from end to end", () => {
  for (let t = 0; t < 60; t += 0.5) assert.ok([0, 1, 2].some((i) => lightAt(i, t).light !== "stop"));
});

test("traffic rolls up to a red line and stops behind it", () => {
  let gap = 20;
  let speed = 8;
  for (let i = 0; i < 60 * 8; i++) {
    speed += (paceToLine(gap, "stop", 8) - speed) * Math.min(1, 4 / 60);
    gap -= speed / 60;
  }
  assert.ok(gap > -0.4 && gap < 1.2, String(gap));
  assert.equal(paceToLine(10, "go", 8), 8);
  assert.equal(paceToLine(-2, "stop", 8), 8);
  assert.equal(paceToLine(2, "slow", 8), 8);
});

test("lights stand on straight road, apart, and away from the bays", () => {
  const spots = placeSignals(900, (s) => (s > 200 && s < 300 ? s / 20 : 0), (s) => s > 400 && s < 430);
  assert.ok(spots.length >= 4);
  spots.forEach((s, i) => {
    assert.ok(!(s > 192 && s < 306) && !(s > 390 && s < 438));
    if (i) assert.ok(s - spots[i - 1]! >= 105);
  });
  assert.ok(nearSignal(spots[0]! + CROSS.to, spots, 900) && nearSignal(spots[0]! - LINE_BACK, spots, 900));
  assert.ok(!nearSignal(spots[0]! + 40, spots, 900));
  assert.ok(nearSignal(2, [898], 900));
});

test("every line at the lights is recorded", () => {
  for (const { voice, text } of SIGNAL_SPOKEN) assert.ok(CLIPS.has(clipName(voice, text)), `${voice}: ${text}`);
});
