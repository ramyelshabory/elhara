import assert from "node:assert/strict";
import { test } from "node:test";
import { DELIVERY_SPOKEN, PIECES, carryPlan, dropFrontOf, handPlan, orderStars, pickFront, planSeconds } from "./delivery.ts";
import { dealCargo, dealDelivery } from "./fare-rules.ts";
import { CLIPS, clipName } from "./voice-clips.ts";

const seat = { x: 0, z: 0 };
const shelf = [{ x: 2.6, z: 0 }];
const bed = [{ x: 1, z: 1.8 }, { x: 0.2, z: 2.2 }];

test("the driver carries every piece himself, and ends where he sat", () => {
  for (const [from, to] of [[shelf, bed], [bed, shelf]] as const) {
    const steps = carryPlan(seat, [...from], [...to]);
    assert.deepEqual(steps.flatMap((step) => step.then ?? []), [...Array.from({ length: PIECES }, () => ["take", "put"]).flat(), "free"]);
    // Hands are full only between a take and the put after it.
    let full = false;
    for (const step of steps) {
      assert.equal(step.hold, full, JSON.stringify(step));
      if (step.then === "take") full = true;
      if (step.then === "put") full = false;
    }
    assert.deepEqual(steps.filter((step) => step.to).at(-1)!.to, seat);
    const time = planSeconds(seat, steps);
    assert.ok(time > 3 && time < 10, String(time));
  }
});

test("the rider is free right after the handover, before the other one is home", () => {
  for (const brings of [true, false]) {
    const steps = handPlan({ x: 3, z: 0 }, { x: 0.8, z: 0.5 }, brings);
    assert.equal(steps[0]!.hold, brings);
    assert.equal(steps.at(-1)!.hold, !brings);
    assert.equal(steps.findIndex((step) => step.then === "free"), steps.length - 2);
  }
});

test("a bicycle takes food from a restaurant to a door, and a trike goes from shop to shop", () => {
  for (let seed = 1; seed < 20; seed++) {
    const food = dealDelivery(seed);
    assert.equal(new Set(food.map((offer) => offer.shop)).size, 10);
    assert.equal(new Set(food.map((offer) => offer.client)).size, 10);
    assert.ok(food.every((offer) => pickFront(offer) === "kitchen" && dropFrontOf(offer) === "door"));
    assert.ok(dealCargo(seed).every((offer) => offer.shop && pickFront(offer) === "shop" && dropFrontOf(offer) === "shop"));
  }
  assert.deepEqual([orderStars(false, 0), orderStars(true, 0), orderStars(true, 5)], [5, 3, 1]);
});

test("what is said around a delivery is recorded", () => {
  for (const { voice, text } of DELIVERY_SPOKEN) assert.ok(CLIPS.has(clipName(voice, text)), `${voice}: ${text}`);
});
