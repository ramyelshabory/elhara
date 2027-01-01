import assert from "node:assert/strict";
import { test } from "node:test";
import { DEEP, JUNCTIONS, MOUTH, inMouth, isLinked, nearJunction, placeJunction, sideTo, wayOut } from "./junction.ts";

test("the three roads lead to each other, and every one can be reached from every other", () => {
  for (const [road, ends] of Object.entries(JUNCTIONS)) {
    assert.ok(isLinked(ends.left) && isLinked(ends.right));
    assert.equal(new Set([road, ends.left, ends.right]).size, 3);
  }
  assert.equal(sideTo("hara", "haram"), "right");
  assert.equal(sideTo("hara", "country"), "left");
  assert.equal(sideTo("nile", "hara"), null);
});

test("the square is on a straight part, clear of the service bays", () => {
  const s = placeJunction("hara", 600, (at) => (at > 440 && at < 480 ? (at - 440) / 30 : at >= 480 ? 1.33 : 0), (at) => at > 495 && at < 520);
  assert.ok(s > 530, String(s));
});

test("only a vehicle that drove out through the opening changes road", () => {
  assert.equal(wayOut(0, 10 + DEEP + 0.5, 10), "right");
  assert.equal(wayOut(-3, -10 - DEEP - 0.5, 10), "left");
  assert.equal(wayOut(0, 9, 10), null);
  assert.equal(wayOut(MOUTH + 1, 30, 10), null);
  assert.ok(inMouth(0) && !inMouth(MOUTH));
  assert.ok(nearJunction(598, 3, 600) && !nearJunction(40, 3, 600));
});
