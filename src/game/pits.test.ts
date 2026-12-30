import assert from "node:assert/strict";
import { test } from "node:test";
import { stationMarks, nextBay, onServiceBay } from "./pits.ts";

test("a station is planted every 150 meters and a short track still gets one", () => {
  assert.deepEqual(stationMarks(800), [48, 198, 348, 498, 648]);
  assert.deepEqual(stationMarks(220), [48]);
  assert.equal(stationMarks(90).length, 1);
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
