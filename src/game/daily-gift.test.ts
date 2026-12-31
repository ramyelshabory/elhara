import assert from "node:assert/strict";
import test from "node:test";
import { GIFTS, giftToday, readGift, takeGift, type GiftState } from "./daily-gift.ts";

const day = (n: number) => new Date(Date.UTC(2027, 0, n)).toISOString().slice(0, 10);

test("seven days in a row give the whole week, then it starts over", () => {
  let state = readGift(null);
  const names: string[] = [];
  for (let n = 1; n <= 8; n++) {
    const taken = takeGift(state, day(n))!;
    names.push(taken.gift.name);
    ({ state } = taken);
  }
  assert.deepEqual(names, [...GIFTS, GIFTS[0]!].map((gift) => gift.name));
});

test("one gift a day", () => {
  const { state } = takeGift(readGift(null), day(1))!;
  assert.equal(takeGift(state, day(1)), null);
});

test("a missed day costs one step, not the week", () => {
  const state: GiftState = { last: day(1), step: 4 };
  assert.equal(giftToday(state, day(2))!.index, 4);
  assert.equal(giftToday(state, day(3))!.index, 3);
  assert.equal(giftToday(state, day(30))!.index, 0);
});

test("turning the clock back gives nothing", () => {
  assert.equal(giftToday({ last: day(20), step: 2 }, day(3)), null);
});

test("the days cross months and years", () => {
  assert.equal(giftToday({ last: "2026-12-31", step: 2 }, "2027-01-01")!.missed, 0);
});

test("a damaged save starts a new week", () => {
  for (const raw of ["{", "7", '{"last":"soon","step":3}']) assert.deepEqual(readGift(raw), { last: "", step: 0 });
  assert.equal(readGift('{"last":"2027-01-01","step":99}').step, GIFTS.length);
});

test("the last gift is the best", () => {
  assert.equal(Math.max(...GIFTS.map((gift) => gift.cash)), GIFTS.at(-1)!.cash);
});
