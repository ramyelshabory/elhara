import assert from "node:assert/strict";
import test from "node:test";
import { CAIRO_TRACKS } from "./streets.ts";
import { CLIPS, clipName } from "./voice-clips.ts";
import { FLOAT_Y, SLIP, WATER_SPOKEN, WATER_Y, dryFrom, isWet, rideLevel, roadGone, roadLevel, swimShare, type WaterZone } from "./water.ts";

const river: WaterZone = { kind: "river", from: -200, to: -100 };

test("dry land is flat, and a road without water never changes", () => {
  assert.equal(roadLevel(river, -99), 0);
  assert.equal(rideLevel(river, -230), 0);
  for (const z of [-500, 0, 500]) {
    assert.equal(roadLevel(null, z), 0);
    assert.equal(swimShare(null, z), 0);
    assert.equal(isWet(null, z, 50), false);
  }
});

test("the slipway goes down without a step, the same from both shores", () => {
  let before = 0;
  for (let out = 0; out <= 40; out += 0.5) {
    const level = rideLevel(river, -100 - out);
    assert.ok(level <= before && before - level < 0.06, `${out}`);
    assert.ok(Math.abs(level - rideLevel(river, -200 + out)) < 1e-9);
    before = level;
  }
  assert.equal(before, FLOAT_Y);
  assert.ok(FLOAT_Y < WATER_Y);
});

test("a vehicle floats before the road is gone", () => {
  assert.equal(swimShare(river, -100), 0);
  assert.equal(swimShare(river, -100 - SLIP), 1);
  assert.ok(roadGone(river, -100 - SLIP) && !roadGone(river, -100 - SLIP + 1));
});

test("whoever would stand in the water is moved to the far shore", () => {
  const z = (s: number) => -s;
  assert.equal(dryFrom(river, 40, z), 40);
  const s = dryFrom(river, 150, z);
  assert.ok(s > 200 && !isWet(river, z(s), 9));
});

const wet = CAIRO_TRACKS.filter((track) => track.water);
test("both water roads start on land, cross a shore on a straight, and keep enough land", () => {
  assert.deepEqual(wet.map((track) => track.id), ["nile", "sea"]);
  for (const track of wet) {
    assert.ok(!isWet(track.water!, track.knots[0]!.z, 20));
    const shores = [track.water!.from, track.water!.to];
    for (let i = 1; i < track.knots.length; i++) {
      const [a, b] = [track.knots[i - 1]!, track.knots[i]!];
      for (const shore of shores) if ((a.z - shore) * (b.z - shore) < 0) assert.ok(Math.abs(b.x - a.x) < Math.abs(b.z - a.z) * 0.12, `${track.id} ${shore}`);
    }
  }
});

test("everything said on the water is recorded", () => {
  for (const { voice, text } of WATER_SPOKEN) assert.ok(CLIPS.has(clipName(voice, text)), `${voice}: ${text}`);
});
