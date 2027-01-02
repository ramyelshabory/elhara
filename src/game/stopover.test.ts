import assert from "node:assert/strict";
import { test } from "node:test";
import { FILM, MISSED, STOPS, STOP_SPOKEN, STOP_TRIP, roomForStop, shopsOn, shotAt, stopFits, stopSays, wishOf, type StopKind } from "./stopover.ts";
import { CLIPS, clipName } from "./voice-clips.ts";

test("only riders on trips over a hundred and fifty meters ask, and not all of them", () => {
  assert.equal(wishOf({ meters: STOP_TRIP, visitor: false }, 0, 0), null);
  assert.equal(wishOf({ meters: 300, haul: true, visitor: false }, 0, 0), null);
  assert.equal(wishOf({ meters: 300, visitor: false }, 0.9, 0), null);
  const rolls = Array.from({ length: 100 }, (_, i) => i / 100);
  const local = new Set(rolls.map((kind) => wishOf({ meters: 151, visitor: false }, 0.1, kind)));
  assert.deepEqual([...local].sort(), ["chemist", "coffee", "food", "market", "sweets"]);
  const visitor = rolls.map((kind) => wishOf({ meters: 300, visitor: true }, 0.1, kind));
  assert.ok(visitor.filter((kind) => kind === "bazaar").length > 50);
});

test("the stop is far enough ahead to brake, and before the end of the trip", () => {
  assert.ok(roomForStop(100, 200) && !roomForStop(100, 180));
  assert.ok(stopFits(150, 200) && !stopFits(180, 200));
  assert.ok(stopFits(100, 100 + 34) && MISSED < 34);
  assert.ok(!shopsOn("ring") && !shopsOn("azhar") && !shopsOn("airport") && shopsOn("hara") && shopsOn("salah"));
});

test("every stop pays, and the bazaar pays most", () => {
  for (const [kind, stop] of Object.entries(STOPS)) assert.ok(stop.pays >= 15 && (kind === "bazaar" || stop.pays < STOPS.bazaar.pays));
});

test("the film lasts eight seconds and shows all four shots", () => {
  assert.equal(FILM.long, 8);
  assert.deepEqual([0, 2, 4, 7].map(shotAt), ["walk", "greet", "choose", "leave"]);
});

test("every word of a stop is recorded", () => {
  for (const { voice, text } of STOP_SPOKEN) assert.ok(CLIPS.has(clipName(voice, text)), `${voice}: ${text}`);
  for (const kind of [...(Object.keys(STOPS) as StopKind[]), "thanks", "missed"] as const) for (const voice of ["man", "woman"] as const) assert.ok(CLIPS.has(clipName(voice, stopSays(kind, voice, false))));
  for (const kind of ["bazaar", "coffee", "food", "thanks", "missed"] as const) assert.match(stopSays(kind, "woman", true), /^[A-Z]/);
});
