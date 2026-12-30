import assert from "node:assert/strict";
import { test } from "node:test";
import { shiftStars, starText } from "./stars.ts";

test("stars go from one to three, and an empty shift is zero", () => {
  assert.equal(shiftStars(40, 0, 1), 0);
  assert.equal(shiftStars(1000, 0, 3), 0);
  assert.equal(shiftStars(40, 1, 1), 1);
  assert.equal(shiftStars(400, 7, 1), 2);
  assert.equal(shiftStars(1000, 14, 1.5), 3);
  assert.equal(starText(0), "☆☆☆");
  assert.equal(starText(2), "★★☆");
});
