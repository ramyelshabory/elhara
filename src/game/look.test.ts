import assert from "node:assert/strict";
import test from "node:test";
import { BLOOM_KEY } from "./bloom.ts";
import { COOL_KEY } from "./detail.ts";
import { HAGGLE_KEY } from "./haggle.ts";
import { BOX_RACK, CHOICE_KEYS, SHIRT_RACK, dressed, newLook, readLook } from "./look.ts";
import { DRIVERS, PROFILE_KEY } from "./profile.ts";
import { RAMADAN_KEY } from "./ramadan.ts";

const ROADS = ["hara", "haram", "nile"];

test("a missing or broken save gives the plain choices", () => {
  for (const text of [null, "", "{", "5", "null", '"x"', "[]", '{"track":7,"weather":"toString","time":"noon","radio":"yes","shirts":null}'])
    assert.deepEqual(readLook(text, ROADS), newLook());
});

test("what was saved comes back the same", () => {
  const look = { ...newLook(), track: "haram", weather: "rainy" as const, time: "night" as const, radio: true, shirts: { d2: SHIRT_RACK[1].color }, box: BOX_RACK[2].color };
  assert.deepEqual(readLook(JSON.stringify(look), ROADS), look);
});

test("the box of the trike takes a colour from the rack or none", () => {
  assert.equal(readLook(JSON.stringify({ box: 77 }), ROADS).box, undefined);
  assert.equal(readLook(JSON.stringify({ box: BOX_RACK[0].color }), ROADS).box, BOX_RACK[0].color);
});

test("a road that is no longer in the game is left", () => {
  assert.equal(readLook('{"track":"moon"}', ROADS).track, "hara");
});

test("a chosen shirt is for one driver only, and only from the rack", () => {
  const look = readLook(JSON.stringify({ shirts: { d1: SHIRT_RACK[0].color, d2: 123, d9: SHIRT_RACK[0].color } }), ROADS);
  assert.deepEqual(look.shirts, { d1: SHIRT_RACK[0].color });
  assert.equal(dressed(DRIVERS[0]!, look).shirt, SHIRT_RACK[0].color);
  assert.equal(dressed(DRIVERS[1]!, look), DRIVERS[1]);
  for (const driver of DRIVERS) assert.ok(!SHIRT_RACK.some((item) => item.color === driver.shirt));
});

test("going back to the original never touches money or stages", () => {
  for (const key of [BLOOM_KEY, COOL_KEY, HAGGLE_KEY, RAMADAN_KEY]) assert.ok((CHOICE_KEYS as readonly string[]).includes(key));
  for (const key of [PROFILE_KEY, "hara-life-v2", "hara-workshop", "hara-store", "hara-career-v1", "hara-open"]) assert.ok(!(CHOICE_KEYS as readonly string[]).includes(key));
});
