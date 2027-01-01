import assert from "node:assert/strict";
import { test } from "node:test";
import { dealCargo, dealOffers } from "./fare-rules.ts";
import { AROUND, inCairo, placeOffers, sightOn, vipTrip } from "./places.ts";
import { CAIRO_TRACKS } from "./streets.ts";

test("every road sends its customers somewhere on that road", () => {
  for (const id of ["hara", "corniche", "alleys", ...CAIRO_TRACKS.map((track) => track.id)]) {
    const around = AROUND[id]!;
    assert.ok(around, id);
    const known = [...around.local, ...around.sights];
    for (let seed = 1; seed < 40; seed++) {
      for (const offer of placeOffers(dealOffers(seed), id, seed)) {
        assert.ok(known.includes(offer.dest), `${id}: ${offer.dest}`);
        assert.ok(offer.ask.includes(offer.dest), offer.ask);
      }
      assert.ok(around.vip.includes(vipTrip(id, seed).dest));
      assert.ok(around.sights.includes(sightOn(id, seed)));
    }
  }
});

test("nobody on the Corniche of Alexandria asks for the Pyramids", () => {
  const asked = Array.from({ length: 60 }, (_, seed) => placeOffers(dealOffers(seed), "alex-corniche", seed)).flat().map((offer) => offer.dest + offer.ask).join(" ");
  assert.doesNotMatch(asked, /الأهرام|الهرم|العتبة|الدقي|خان الخليلي|الحسين/);
  assert.match(asked, /قلعة قايتباي/);
  assert.equal(inCairo("alex-corniche"), false);
  assert.equal(inCairo("haram"), true);
});

test("goods keep their own addresses", () => {
  assert.deepEqual(placeOffers(dealCargo(3), "sea", 3), dealCargo(3));
});
