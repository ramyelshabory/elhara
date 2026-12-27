import assert from "node:assert/strict";
import { test } from "node:test";
import { autoGear, gearCap, gearFactor, gearSweet, shiftGear } from "./gearbox.ts";

test("manual gears climb, and the wrong gear pulls less", () => {
  assert.ok(gearSweet(1) < gearSweet(5));
  assert.ok(gearCap(1, 20) < gearCap(5, 20));
  assert.ok(gearFactor(gearSweet(2), 2) > gearFactor(gearSweet(5), 2));
  assert.equal(shiftGear(1, -1), 1);
  assert.equal(shiftGear(5, 1), 5);
  assert.equal(shiftGear(3, 1), 4);
});

test("automatic picks a higher gear as the car goes faster", () => {
  assert.equal(autoGear(0), 1);
  assert.ok(autoGear(18) > autoGear(4));
  assert.equal(autoGear(30), 5);
});
