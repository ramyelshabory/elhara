import assert from "node:assert/strict";
import test from "node:test";
import { DETAIL, frameGap, newDetail, tuneUnder, warmTop, warmth, tuneDetail, type Detail } from "./detail.ts";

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

/** Pictures a second on a screen with this many refreshes. */
const shown = (hz: number, gap: number) => {
  let last = -1000;
  let count = 0;
  for (let i = 0; i < hz * 10; i++) {
    const now = (i * 1000) / hz;
    if (now - last < gap) continue;
    last = now;
    count++;
  }
  return count / 10;
};

test("no screen draws more than it needs", () => {
  for (const hz of [60, 120]) {
    assert.ok(Math.abs(shown(hz, frameGap("drive", false)) - 60) < 1, `${hz}`);
    assert.ok(Math.abs(shown(hz, frameGap("drive", true)) - 30) < 1, `${hz}`);
    assert.ok(Math.abs(shown(hz, frameGap("calm", false)) - 30) < 1, `${hz}`);
    assert.ok(shown(hz, frameGap("still", false)) < 12, `${hz}`);
  }
  assert.ok(shown(90, frameGap("drive", false)) > 85);
});

test("a long drive eases the picture off, and a rest brings it back", () => {
  let driven = 0;
  for (let i = 0; i < 13 * 60; i++) driven = warmth(driven, 1, true);
  let now = tuneUnder(newDetail(5), 60, warmTop(driven, false));
  assert.equal(now.level, 3);
  assert.equal(now.top, 5);
  for (let i = 0; i < 5; i++) now = tuneUnder(now, 60, warmTop(driven, false));
  assert.equal(now.level, 3);
  driven = warmth(driven, 600, false);
  assert.equal(driven, 0);
  for (let i = 0; i < 9; i++) now = tuneUnder(now, 60, warmTop(driven, false));
  assert.equal(now.level, 5);
});

test("the saver keeps the plainer picture, and a slow phone still goes lower", () => {
  assert.equal(tuneUnder(newDetail(5), 60, warmTop(0, true)).level, 3);
  const slow = tuneUnder(newDetail(3), 30, warmTop(0, true));
  assert.deepEqual([slow.level, slow.top], [2, 2]);
});
