import assert from "node:assert/strict";
import { test } from "node:test";
import { SHIFT_MAX, SHIFT_START, baseFare, dealOffers, grantShift, isFastDrop, settleFare } from "./fare-rules.ts";

const quiet = { seconds: 10, hits: 0, drifts: 0, horned: false };

test("every deal shows near, mid, and far in a shuffled order", () => {
  const first = dealOffers(3).map((offer) => offer.meters);
  const second = dealOffers(9).map((offer) => offer.meters);
  assert.deepEqual([...first].sort((a, b) => a - b), [60, 120, 220]);
  assert.equal(first.length, 3);
  const orders = [3, 4, 5, 8, 9].map((seed) => dealOffers(seed).map((offer) => offer.meters).join(","));
  assert.ok(new Set(orders).size > 1);
  assert.ok(baseFare(60) < baseFare(120));
  assert.ok(baseFare(120) < baseFare(220));
});

test("riders pay for the promise they made", () => {
  const clean = settleFare({ meters: 60, clock: 26, perk: "clean" }, quiet, 1);
  const bumped = settleFare({ meters: 60, clock: 26, perk: "clean" }, { ...quiet, hits: 1 }, 1);
  assert.equal(clean, Math.round(baseFare(60) * 1.5));
  assert.equal(bumped, baseFare(60));

  const doubled = settleFare({ meters: 220, clock: 52, perk: "hurry" }, { ...quiet, seconds: 20 }, 1);
  const late = settleFare({ meters: 220, clock: 52, perk: "hurry" }, { ...quiet, seconds: 40 }, 1);
  assert.equal(doubled, baseFare(220) * 2);
  assert.equal(late, baseFare(220));

  const drifted = settleFare({ meters: 120, clock: 40, perk: "drift" }, { ...quiet, drifts: 3 }, 1);
  assert.equal(drifted, baseFare(120) + 15);

  const silent = settleFare({ meters: 60, clock: 26, perk: "quiet" }, quiet, 1);
  const honked = settleFare({ meters: 60, clock: 26, perk: "quiet" }, { ...quiet, horned: true }, 1);
  assert.equal(silent, Math.round(baseFare(60) * 1.5));
  assert.equal(honked, baseFare(60));
});

test("a fast drop adds eight seconds and the shift cannot pass five minutes", () => {
  assert.equal(isFastDrop(10, 26), true);
  assert.equal(isFastDrop(20, 26), false);
  assert.equal(grantShift(SHIFT_START, true), SHIFT_START + 8);
  assert.equal(grantShift(SHIFT_MAX - 3, true), SHIFT_MAX);
  assert.equal(grantShift(40, false), 40);
});
