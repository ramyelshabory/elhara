import assert from "node:assert/strict";
import test from "node:test";
import { DETAIL, newDetail, tuneDetail, type Detail } from "./detail.ts";

/** A phone whose speed depends only on how much it draws. */
const settle = (start: number, speed: (level: number) => number, looks = 60) => {
  let now: Detail = newDetail(start);
  const seen = [now.level];
  for (let i = 0; i < looks; i++) {
    now = tuneDetail(now, speed(now.level));
    seen.push(now.level);
  }
  return { now, seen };
};

test("a weak phone goes down until it runs well, and stays there", () => {
  const { now, seen } = settle(2, (level) => [40, 31, 22, 15, 10, 8][level]!);
  assert.equal(now.level, 1);
  assert.equal(new Set(seen.slice(5)).size, 1);
});

test("a strong phone climbs to the finest picture", () => {
  assert.equal(settle(2, () => 60).now.level, DETAIL.length - 1);
});

test("a middle phone tries one step, comes back, and does not try it again", () => {
  const { now, seen } = settle(2, (level) => (level > 2 ? 38 : 60));
  assert.equal(now.level, 2);
  assert.equal(seen.filter((level) => level === 3).length, 1);
});

test("a very slow phone drops two steps at once, and never below the last", () => {
  assert.equal(tuneDetail(newDetail(2), 9).level, 0);
  assert.equal(tuneDetail(newDetail(0), 5).level, 0);
});

test("a hot phone that slows down late still steps back", () => {
  let now = settle(2, () => 60).now;
  now = tuneDetail(now, 40);
  assert.equal(now.level, DETAIL.length - 2);
  assert.equal(now.top, DETAIL.length - 2);
});

test("a damaged save starts from the plain picture", () => {
  assert.equal(newDetail(Number("x")).level, 2);
  assert.equal(newDetail(99).level, DETAIL.length - 1);
});
