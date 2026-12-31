import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { LINE_BOOK } from "./rider-lines.ts";
import { DRIVERS } from "./profile.ts";
import { HORNS, hornFile, hornFor } from "./horns.ts";
import { RIDES } from "./profile.ts";
import { VOICE_GAP, personPitch, stretchVoice } from "./voice-shift.ts";
import { CLIPS, clipName } from "./voice-clips.ts";

test("every built-in rider line has its recording", () => {
  for (const card of LINE_BOOK) {
    if (card.voice === "crate") continue;
    for (const line of card.lines) assert.ok(CLIPS.has(clipName(card.voice, line)), `${card.id}: ${line}`);
  }
  for (const clip of CLIPS) assert.ok(existsSync(new URL(`../../public/voices/${clip}.mp3`, import.meta.url)), clip);
});

test("nobody sounds like the driver, and everyone keeps one voice", () => {
  for (const driver of DRIVERS) for (const name of ["حمادة", "أم علي", "نورا", "الحاج سيد", "المنافس", ""]) {
    const pitch = personPitch(name, driver.voice.pitch);
    assert.equal(pitch, personPitch(name, driver.voice.pitch));
    assert.ok(Math.abs(pitch / driver.voice.pitch - 1) >= VOICE_GAP, `${driver.name} / ${name}`);
  }
  assert.equal(new Set(DRIVERS.map((driver) => driver.voice.pitch)).size, DRIVERS.length);
});

test("a stretched voice is longer and keeps its pitch", () => {
  const rate = 24000;
  const wave = Float32Array.from({ length: rate }, (_, i) => Math.sin((2 * Math.PI * 200 * i) / rate));
  for (const factor of [0.82, 1.2]) {
    const out = stretchVoice(wave, rate, factor);
    assert.ok(Math.abs(out.length / wave.length - factor) < 0.01);
    let crossings = 0;
    const from = Math.floor(out.length * 0.2);
    const to = Math.floor(out.length * 0.8);
    for (let i = from; i < to; i++) if (out[i]! < 0 && out[i + 1]! >= 0) crossings += 1;
    assert.ok(Math.abs((crossings * rate) / (to - from) - 200) < 5, String(crossings));
  }
});

test("every horn is a real recording", () => {
  const files = [...RIDES.map((ride) => hornFor(ride, "")), ...HORNS.filter((item) => item.id).map((item) => hornFor("tuk", item.id))];
  assert.equal(new Set(files).size, RIDES.length + HORNS.length - 1);
  for (const id of files) assert.ok(existsSync(new URL(`../../public/voices/${hornFile(id)}.mp3`, import.meta.url)), id);
});
