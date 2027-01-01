import assert from "node:assert/strict";
import { test } from "node:test";
import { TAKE_MAX, TAKE_RATE, openVoices, shapeTake, toRate } from "./my-voice.ts";

const tone = (seconds: number, loud: number, rate = TAKE_RATE) => Float32Array.from({ length: Math.round(seconds * rate) }, (_, i) => loud * Math.sin((2 * Math.PI * 220 * i) / rate));
const join = (...parts: Float32Array[]) => Float32Array.from(parts.flatMap((part) => [...part]));
const loudness = (pcm: Int16Array) => Math.sqrt(pcm.reduce((sum, one) => sum + (one / 32767) ** 2, 0) / pcm.length);

test("the silence before and after the voice is cut", () => {
  const made = shapeTake(join(tone(1, 0), tone(1, 0.2), tone(1.5, 0)), TAKE_RATE);
  assert.ok(made.ok);
  const seconds = made.pcm.length / TAKE_RATE;
  assert.ok(seconds > 1.1 && seconds < 1.25, String(seconds));
});

test("a low voice and a loud one come out the same", () => {
  for (const loud of [0.03, 0.2, 0.95]) {
    const made = shapeTake(tone(1, loud), TAKE_RATE);
    assert.ok(made.ok);
    assert.ok(Math.abs(loudness(made.pcm) - 0.126) < 0.01, String(loud));
    assert.ok(made.pcm.every((one) => Math.abs(one) < 32767));
    assert.equal(Math.abs(made.pcm[0]!), 0);
  }
});

test("silence, a click and a cut word are refused, and a long one is cut", () => {
  assert.deepEqual(shapeTake(tone(2, 0.001), TAKE_RATE), { ok: false, why: "quiet" });
  assert.deepEqual(shapeTake(new Float32Array(0), TAKE_RATE), { ok: false, why: "quiet" });
  assert.deepEqual(shapeTake(join(tone(1, 0), tone(0.1, 0.5), tone(1, 0)), TAKE_RATE), { ok: false, why: "short" });
  const long = shapeTake(tone(8, 0.2), TAKE_RATE);
  assert.ok(long.ok && long.pcm.length <= TAKE_MAX * TAKE_RATE);
});

test("fewer samples keep the length and the tone", () => {
  const low = toRate(tone(1, 0.5, 48_000), 48_000, TAKE_RATE);
  assert.equal(low.length, TAKE_RATE);
  let turns = 0;
  for (let i = 1; i < low.length; i++) if (low[i - 1]! < 0 && low[i]! >= 0) turns += 1;
  assert.ok(Math.abs(turns - 220) < 3);
});

test("a phone without storage plays the original lines", async () => {
  const voices = openVoices();
  await voices.ready;
  assert.equal(voices.has("man-x"), false);
  assert.equal(await voices.get("man-x"), null);
  assert.equal(await voices.keep({ clip: "man-x", rate: TAKE_RATE, pcm: new Int16Array(4), at: 0 }), false);
  assert.equal(voices.count, 0);
});
