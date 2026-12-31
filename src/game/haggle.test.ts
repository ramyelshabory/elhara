import assert from "node:assert/strict";
import test from "node:test";
import { HAGGLE_SHARE, HAGGLE_SPOKEN, haggleOver, pickTemper, settleHaggle, type Move, type Temper } from "./haggle.ts";
import { CLIPS, clipName } from "./voice-clips.ts";

const worth = (temper: Temper, move: Move, ask = 200) => {
  let sum = 0;
  for (let i = 0; i < 1000; i++) sum += settleHaggle(ask, temper, move, (i + 0.5) / 1000).price;
  return sum / 1000;
};
const best = (temper: Temper) => (["agree", "middle", "firm"] as const).map((move) => [move, worth(temper, move)] as const).sort((a, b) => b[1] - a[1])[0]![0];

test("reading the face pays: every temper has another best answer", () => {
  assert.equal(best("soft"), "firm");
  assert.equal(best("tight"), "middle");
  assert.equal(best("proud"), "agree");
});

test("no deal is ever above the price on the sign", () => {
  for (const ask of [18, 26, 64, 155, 900])
    for (const temper of ["soft", "tight", "proud"] as const) {
      const { bid, middle } = haggleOver(ask, temper);
      assert.ok(bid < middle && middle < ask, `${ask} ${temper}`);
      for (const move of ["agree", "middle", "firm"] as const) for (const roll of [0, 0.5, 0.99]) assert.ok(settleHaggle(ask, temper, move, roll).price <= ask);
    }
});

test("saying yes always closes the deal", () => {
  for (const temper of ["soft", "tight", "proud"] as const) assert.equal(settleHaggle(100, temper, "agree", 0.999).end, "happy");
});

test("one rider in four bargains", () => {
  assert.equal(HAGGLE_SHARE, 0.25);
  assert.equal(pickTemper(0.25, 0.1), null);
  assert.deepEqual([0.1, 0.5, 0.9].map((kind) => pickTemper(0.1, kind)), ["soft", "tight", "proud"]);
});

test("every line of the bargaining is recorded", () => {
  for (const { voice, text } of HAGGLE_SPOKEN) assert.ok(CLIPS.has(clipName(voice, text)), `${voice}: ${text}`);
});
