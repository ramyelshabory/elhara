import assert from "node:assert/strict";
import { test } from "node:test";
import { BODY_LOW, FUEL_LOW, driveFactor } from "./service.ts";
import { TOW_FUEL, afterTow, nearestBay, stranded, towPays, towPrice } from "./tow.ts";

test("help is offered only when there is nothing left to drive with", () => {
  assert.equal(stranded(1, 50, false), null);
  assert.equal(stranded(0, 50, false), "gas");
  assert.equal(stranded(0, 50, true), null);
  assert.equal(stranded(60, 3, true), "fix");
  assert.equal(stranded(0, 0, false), "gas");
});

test("the truck goes to the closest bay, ahead or behind, across the start line too", () => {
  assert.deepEqual(nearestBay(100, [48, 198, 348], 600), { index: 0, gap: -52 });
  assert.deepEqual(nearestBay(140, [48, 198, 348], 600), { index: 1, gap: 58 });
  assert.deepEqual(nearestBay(590, [48, 348], 600), { index: 0, gap: 58 });
  assert.equal(nearestBay(0, [], 600), null);
});

test("a rider is not carried past his stop", () => {
  assert.deepEqual(nearestBay(140, [48, 198], 600, 30), { index: 0, gap: -92 });
  assert.deepEqual(nearestBay(140, [48, 198], 600, 80), { index: 1, gap: 58 });
});

test("an empty pocket is never left in the street, and never goes under zero", () => {
  assert.equal(towPays(towPrice(60), 500), 48);
  assert.equal(towPays(towPrice(60), 20), 20);
  assert.equal(towPays(towPrice(60), 0), 0);
  const next = afterTow(0, 0);
  assert.ok(driveFactor(next.fuel, next.condition) > driveFactor(0, 0) * 1.5);
  // The can is not a full service.
  assert.ok(TOW_FUEL < FUEL_LOW && next.condition < BODY_LOW);
  assert.deepEqual(afterTow(70, 90), { fuel: 70, condition: 90 });
});
