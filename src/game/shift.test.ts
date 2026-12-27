import assert from "node:assert/strict";
import { test } from "node:test";
import { breakCombo, bumpCombo } from "./combo.ts";
import { SHIFT_MAX, SHIFT_START, dealOffers, grantShift, isFastDrop, settleFare } from "./fare-rules.ts";
import { shiftStars } from "./stars.ts";

test("a full shift resolves on every track", () => {
  for (const track of ["hara", "corniche", "alleys"]) {
    let money = 0;
    let combo = 1;
    let bestCombo = 1;
    let left = SHIFT_START;
    let drops = 0;
    const offers = dealOffers(track.length * 11);
    assert.equal(offers.length, 10);
    assert.ok(offers.some((offer) => offer.meters === 60));
    assert.ok(offers.some((offer) => offer.meters === 120));
    assert.ok(offers.some((offer) => offer.meters === 220));
    for (const offer of offers) {
      const seconds = offer.clock * 0.4;
      const hits = offer.meters === 220 ? 1 : 0;
      if (hits > 0) combo = breakCombo();
      else combo = bumpCombo(combo);
      bestCombo = Math.max(bestCombo, combo);
      money += settleFare(offer, { seconds, hits, drifts: offer.perk === "drift" ? 2 : 0, horned: false }, combo);
      left = grantShift(left, 0, isFastDrop(seconds, offer.clock));
      drops += 1;
    }
    assert.ok(money > offers.length * 18, track);
    assert.ok(left <= SHIFT_MAX, track);
    assert.ok(shiftStars(money, drops, bestCombo) >= 2, track);
  }
});
