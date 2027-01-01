import assert from "node:assert/strict";
import { test } from "node:test";
import { CHECK_PACE, GATE, ROAD_SPOKEN, followed, judgeCheck, nextIn } from "./road-events.ts";
import { CLIPS, clipName } from "./voice-clips.ts";

test("a checkpoint lets the slow and straight through", () => {
  assert.equal(judgeCheck(CHECK_PACE - 1, 0), "clean");
  assert.equal(judgeCheck(CHECK_PACE + 1, 0), "fast");
  assert.equal(judgeCheck(3, GATE), "crash");
});

test("checkpoints and weddings take turns", () => {
  assert.notEqual(followed("check"), "check");
  assert.equal(followed("wedding"), "check");
  assert.ok(nextIn(() => 0) >= 60 && nextIn(() => 1) < 180);
});

test("what they say is recorded", () => {
  for (const { voice, text } of ROAD_SPOKEN) assert.ok(CLIPS.has(clipName(voice, text)), text);
});
