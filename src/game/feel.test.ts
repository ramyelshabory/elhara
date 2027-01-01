import assert from "node:assert/strict";
import { test } from "node:test";
import { exhaustRate, gripHold, leanForward, leanOut, newSpring, skidDepth, slipShare, speedTremble, stepSpring, viewAngle, wheelLift, type Ride } from "./feel.ts";

test("the nose dips under braking, lifts with gas, and lifts more with nitro", () => {
  for (const ride of ["tuktuk", "moto", "bus", "car", "scooter", "bicycle"] as Ride[]) {
    assert.ok(leanForward(ride, -12) > 0.02);
    assert.ok(leanForward(ride, 6) < 0);
    assert.ok(leanForward(ride, 6, true) < leanForward(ride, 6));
    assert.ok(Math.abs(leanForward(ride, -400)) < 0.1);
  }
});

test("the body leans with speed and slides further, and two-wheelers keep their own lean", () => {
  assert.equal(leanOut("tuktuk", 1, 0, false), 0);
  assert.ok(leanOut("tuktuk", 1, 9, true) > leanOut("tuktuk", 1, 9, false));
  assert.ok(leanOut("tuktuk", 1, 9, false) > leanOut("bus", 1, 9, false));
  assert.equal(leanOut("car", -1, 9, false), -leanOut("car", 1, 9, false));
  assert.equal(leanOut("scooter", 1, 9, false), 0);
});

test("a spring overshoots, settles, and stays calm on a slow phone", () => {
  for (const dt of [1 / 60, 1 / 12]) {
    const spring = newSpring();
    let peak = 0;
    for (let t = 0; t < 3; t += dt) peak = Math.max(peak, stepSpring(spring, 1, 95, 9.5, dt));
    assert.ok(peak > 1.02 && peak < 1.5, String(peak));
    assert.ok(Math.abs(spring.at - 1) < 0.02);
  }
});

test("tyres hold in town and let go in a hard fast turn", () => {
  assert.equal(slipShare(1, 6, 15), 0);
  assert.equal(slipShare(0.3, 15, 15), 0);
  assert.ok(slipShare(1, 15, 15) > 0.99);
  assert.ok(gripHold(1) < gripHold(0) && gripHold(1) > 3);
  assert.equal(skidDepth(2, 3, true, true), 0);
  assert.equal(skidDepth(9, 0, false, false), 0);
  assert.ok(skidDepth(9, 0, true, false) > 0.3 && skidDepth(9, 0.2, false, true) >= 0.8);
});

test("speed widens the view up to 75 degrees, trembles late, and smokes with the pedal", () => {
  assert.equal(viewAngle(54, 0, false), 54);
  assert.equal(viewAngle(54, 17, true), 75);
  assert.ok(viewAngle(54, 17, false) < 67);
  assert.equal(speedTremble(11), 0);
  assert.ok(speedTremble(40) <= 0.012);
  assert.ok(exhaustRate(false, 0, false) < exhaustRate(true, 10, false) && exhaustRate(true, 10, false) < exhaustRate(true, 10, true));
  assert.ok(Math.abs(wheelLift(123, 2, 0)) < 0.012);
  assert.ok(wheelLift(0, 0, 0.5) > 0.09);
});
