import assert from "node:assert/strict";
import { test } from "node:test";
import { shiftStars, starText } from "./stars.ts";

test("stars go from one to three", () => {
  assert.equal(shiftStars(40, 1, 1), 1);
  assert.equal(shiftStars(160, 2, 1), 2);
  assert.equal(shiftStars(400, 4, 1.5), 3);
  assert.equal(starText(2), "★★☆");
});
