import assert from "node:assert/strict";
import { test } from "node:test";
import { quoteSupply, stationMarks, SUPPLIES, nextBay, onServiceBay } from "./pits.ts";

test("a station is planted every 150 meters and a short track still gets one", () => {
  assert.deepEqual(stationMarks(800), [48, 198, 348, 498, 648]);
  assert.deepEqual(stationMarks(220), [48]);
  assert.equal(stationMarks(90).length, 1);
  assert.equal(SUPPLIES[0]!.price, 12);
});

test("the supermarket charges and the coffee cannot push the shift past five minutes", () => {
  const coffee = quoteSupply({ wallet: 40, shiftLeft: 20, shiftElapsed: 275, fuel: 50, condition: 40 }, "coffee");
  assert.equal(coffee.ok, true);
  assert.equal(coffee.wallet, 28);
  assert.equal(coffee.shiftElapsed + coffee.shiftLeft, 300);

  const broke = quoteSupply({ wallet: 5, shiftLeft: 40, shiftElapsed: 10, fuel: 20, condition: 20 }, "tire");
  assert.equal(broke.ok, false);
  assert.equal(broke.need, 23);

  const oil = quoteSupply({ wallet: 18, shiftLeft: 40, shiftElapsed: 10, fuel: 10, condition: 90 }, "oil");
  assert.equal(oil.condition, 100);
  assert.equal(oil.wallet, 0);
});

test("carts never stand on a service bay", () => {
  assert.equal(onServiceBay(48, 746), true);
  assert.equal(onServiceBay(64, 746), true);
  assert.equal(onServiceBay(104, 746), false);
});

test("the arrow picks the next bay ahead, not the nearest one behind", () => {
  assert.equal(nextBay(70, [48, 198, 348], 746), 1);
  assert.equal(nextBay(700, [48, 198, 348], 746), 0);
  assert.equal(nextBay(50, [48, 198, 348], 746), 0);
});
