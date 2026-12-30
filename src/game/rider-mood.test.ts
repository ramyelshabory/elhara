import assert from "node:assert/strict";
import { test } from "node:test";
import { MOOD_START, moodFace, newSense, riderType, senseRide, shiftMood, tipFor } from "./rider-mood.ts";

const cruise = { speed: 9, steer: 0, braking: false, boosting: false, drifting: false, stopping: false };

test("a hurried rider loves nitro and a calm one hates it", () => {
  assert.equal(riderType("حمادة", "hurry"), "hurry");
  assert.equal(riderType("الحاج سيد", "quiet"), "calm");
  assert.ok(shiftMood(MOOD_START, "hurry", "nitro") > MOOD_START);
  assert.ok(shiftMood(MOOD_START, "calm", "nitro") < MOOD_START);
  assert.equal(shiftMood(3, "calm", "hit"), 0);
});

test("the face and the tip follow the mood", () => {
  assert.equal(moodFace(90), "😄");
  assert.equal(moodFace(50), "😰");
  assert.equal(moodFace(10), "😡");
  assert.equal(tipFor(100, 20, true), 0);
  assert.ok(tipFor(100, 100, false) > tipFor(100, 70, false));
  assert.ok(tipFor(100, 70, true) > tipFor(100, 70, false));
  assert.equal(tipFor(0, 100, true), 0);
});

function brakeFrom(fps: number, stopping: boolean) {
  const sense = newSense();
  const seen: string[] = [];
  for (let speed = 10; speed > 0; speed -= 15 / fps) seen.push(...senseRide(sense, { ...cruise, speed, braking: true, stopping }, 1 / fps));
  return seen;
}

test("a hard brake is felt once, at any frame rate, and not when pulling up at the door", () => {
  assert.deepEqual(brakeFrom(60, false), ["brake"]);
  assert.deepEqual(brakeFrom(30, false), ["brake"]);
  assert.deepEqual(brakeFrom(60, true), []);
});

test("steady driving earns thanks and a short flick of the wheel is ignored", () => {
  const sense = newSense();
  const seen: string[] = [];
  for (let i = 0; i < 60 * 15; i++) seen.push(...senseRide(sense, { ...cruise, steer: i % 120 < 12 ? 1 : 0 }, 1 / 60));
  assert.deepEqual(seen, ["smooth", "smooth"]);
});

test("a long hard turn is felt", () => {
  const sense = newSense();
  const seen: string[] = [];
  for (let i = 0; i < 60; i++) seen.push(...senseRide(sense, { ...cruise, steer: 1 }, 1 / 60));
  assert.deepEqual(seen, ["turn"]);
});
