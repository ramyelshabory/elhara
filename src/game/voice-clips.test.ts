import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { LINE_BOOK } from "./rider-lines.ts";
import { CLIPS, clipName, voicePitch } from "./voice-clips.ts";

test("every built-in rider line has its recording", () => {
  for (const card of LINE_BOOK) {
    if (card.voice === "crate") continue;
    for (const line of card.lines) assert.ok(CLIPS.has(clipName(card.voice, line)), `${card.id}: ${line}`);
  }
  for (const clip of CLIPS) assert.ok(existsSync(new URL(`../../public/voices/${clip}.mp3`, import.meta.url)), clip);
});

test("a rider keeps one voice and it stays natural", () => {
  assert.equal(voicePitch("دينا"), voicePitch("دينا"));
  for (const name of ["حمادة", "أم علي", "نورا", "الحاج سيد", ""]) assert.ok(voicePitch(name) >= 0.94 && voicePitch(name) <= 1.06);
});
