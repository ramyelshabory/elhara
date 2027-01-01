import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { LINE_BOOK } from "./rider-lines.ts";
import { DRIVERS } from "./profile.ts";
import { HORNS, hornFile, hornFor } from "./horns.ts";
import { RIDES } from "./profile.ts";
import { VOICE_GAP, personPitch, stretchVoice } from "./voice-shift.ts";
import { BANTER, BANTER_SPOKEN, pickBanter } from "./banter.ts";
import { readFileSync, readdirSync } from "node:fs";
import { CAST, STORY_SPOKEN } from "./story.ts";
import { LEGEND_SPOKEN } from "./legend.ts";
import { CLIPS, clipName } from "./voice-clips.ts";
import { TOW_SAID } from "./tow.ts";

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
  // The SUV shares the saloon's horn.
  assert.equal(new Set(files).size, RIDES.length + HORNS.length - 2);
  for (const id of files) assert.ok(existsSync(new URL(`../../public/voices/${hornFile(id)}.mp3`, import.meta.url)), id);
});

test("every guest has talks of their own, each with a recorded answer", () => {
  assert.deepEqual(Object.fromEntries(Object.entries(BANTER).map(([from, pairs]) => [from, pairs.length])), { foreign: 30, gulf: 12, sudan: 11, yemen: 11, somalia: 10, egypt: 35 });
  assert.ok(BANTER.somalia.every((pair) => pair.mean));
  for (const [from, pairs] of Object.entries(BANTER)) if (from !== "egypt") for (const when of ["board", "late", "ride", "scare", "thrill", "drop", "dropLate"]) assert.ok(pairs.some((pair) => pair.when === when && !pair.giza), `${from} ${when}`);
  assert.match(pickBanter("جون", "drop", 0, new Set(), "man", "man", { giza: true })!.rider, /Pyramids/);
  assert.doesNotMatch(pickBanter("جون", "drop", 5, new Set(), "man", "man")!.rider, /Pyramids/);
  assert.ok(BANTER.foreign.every((pair) => !/[\u0600-\u06ff]/.test(pair.rider + pair.driver)));
  for (const { voice, text } of BANTER_SPOKEN) assert.ok(CLIPS.has(clipName(voice, text)), `${voice}: ${text}`);
  const heard = new Set<string>();
  const rides = BANTER.foreign.filter((pair) => pair.when === "ride" && !pair.giza).length;
  for (let i = 0; i < rides; i++) heard.add(pickBanter("جون", "ride", 7, heard, "man", "man")!.key);
  assert.equal(heard.size, rides);
  assert.equal(pickBanter("جون", "ride", 7, heard, "man", "man"), null);
  // Every time of a trip has something to say in every vehicle, on every road.
  for (const name of ["جون", "نوف", "عثمان", "بلقيس", "ليبان", "نورا"]) for (const ride of ["tuk", "car", "suv", "scooter"] as const) for (const cairo of [true, false]) for (const when of name === "نورا" ? (["ride"] as const) : (["board", "late", "ride", "scare", "thrill", "drop", "dropLate"] as const)) {
    const all = Array.from({ length: 40 }, (_, i) => pickBanter(name, when, i, new Set(), "man", "man", { cairo, ride })!);
    for (const talk of all) {
      assert.doesNotMatch(talk.rider + talk.driver, /الأهرامات|to the Pyramids/i);
      if (ride !== "car" && ride !== "suv") assert.doesNotMatch(talk.rider + talk.driver, /العربية|الحزام/);
      if (ride !== "tuk") assert.doesNotMatch(talk.rider, /التوكتوك/);
    }
  }
  assert.match(pickBanter("نوف", "thrill", 0, new Set(), "man", "woman")!.driver, /يا هانم/);
});

test("no line in the game uses the holy name", () => {
  const here = new URL("./", import.meta.url);
  for (const file of readdirSync(here)) {
    if (!file.endsWith(".ts") || file.endsWith(".test.ts")) continue;
    const text = readFileSync(new URL(file, here), "utf8").replace(/[\u064b-\u0652\u0640]/g, "");
    assert.doesNotMatch(text, /[او]?لله(?!رم)/, file);
  }
});

test("every line of the stories is recorded", () => {
  for (const { who, text } of LEGEND_SPOKEN) assert.ok(CLIPS.has(clipName(CAST[who].voice, text)), `${who}: ${text}`);
  for (const { voice, text } of STORY_SPOKEN) assert.ok(CLIPS.has(clipName(voice, text)), `${voice}: ${text}`);
});

test("the man with the truck has his recording", () => {
  assert.ok(CLIPS.has(clipName("man", TOW_SAID)));
});
