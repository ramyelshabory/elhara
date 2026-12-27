import assert from "node:assert/strict";
import { test } from "node:test";
import { breakCombo, bumpCombo } from "./combo.ts";

test("clean drops climb by a quarter and stop at x3", () => {
  let combo = 1;
  combo = bumpCombo(combo);
  assert.equal(combo, 1.25);
  for (let i = 0; i < 12; i++) combo = bumpCombo(combo);
  assert.equal(combo, 3);
});

test("a hit puts the combo back to x1", () => {
  assert.equal(breakCombo(), 1);
});
