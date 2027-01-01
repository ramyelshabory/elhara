import { riderFrom, riderVoice } from "./rider-lines.ts";
import assert from "node:assert/strict";
import { test } from "node:test";
import { GUEST_FARE, SHIFT_SECONDS, baseFare, cargoFare, closePassPay, dealCargo, dealDelivery, dealOffers, dealScooter, guestPays, perkMark, sendAcross, sendFar, sendOnRing, tripFare, sendToGiza, settleFare, shiftClock, trafficForStage } from "./fare-rules.ts";

const quiet = { seconds: 10, hits: 0, drifts: 0, horned: false };

test("every deal shows near, mid, and far in a shuffled order", () => {
  const first = dealOffers(3).map((offer) => offer.meters);
  const second = dealOffers(9).map((offer) => offer.meters);
  assert.equal(first.length, 10);
  assert.ok(first.includes(60) && first.includes(120) && first.includes(220));
  const orders = [3, 4, 5, 8, 9].map((seed) => dealOffers(seed).map((offer) => offer.meters).join(","));
  assert.ok(new Set(orders).size > 1);
  assert.notEqual(first.join(","), second.join(","));
  assert.equal(baseFare(120), 55);
  assert.ok(baseFare(60) < baseFare(120));
  assert.ok(baseFare(120) < baseFare(220));
});

test("a shift is ten minutes and the clock counts it down", () => {
  assert.equal(SHIFT_SECONDS, 600);
  assert.equal(shiftClock(600), "١٠:٠٠");
  assert.equal(shiftClock(61.2), "٠١:٠٢");
  assert.equal(shiftClock(-3), "٠٠:٠٠");
});

test("riders pay for the promise they made", () => {
  const clean = settleFare({ meters: 60, clock: 26, perk: "clean" }, quiet, 1);
  const bumped = settleFare({ meters: 60, clock: 26, perk: "clean" }, { ...quiet, hits: 1 }, 1);
  assert.equal(clean, Math.round(baseFare(60) * 1.5));
  assert.equal(bumped, baseFare(60));

  const doubled = settleFare({ meters: 220, clock: 52, perk: "hurry" }, { ...quiet, seconds: 20 }, 1);
  const late = settleFare({ meters: 220, clock: 52, perk: "hurry" }, { ...quiet, seconds: 40 }, 1);
  assert.equal(doubled, baseFare(220) * 2);
  assert.equal(late, baseFare(220));

  const drifted = settleFare({ meters: 120, clock: 40, perk: "drift" }, { ...quiet, drifts: 3 }, 1);
  assert.equal(drifted, baseFare(120) + 15);

  const silent = settleFare({ meters: 60, clock: 26, perk: "quiet" }, quiet, 1);
  const honked = settleFare({ meters: 60, clock: 26, perk: "quiet" }, { ...quiet, horned: true }, 1);
  assert.equal(silent, Math.round(baseFare(60) * 1.5));
  assert.equal(honked, baseFare(60));
});

test("a cargo run pays more than a passenger fare of the same length", () => {
  const loads = dealCargo(4);
  assert.equal(loads.length, 10);
  assert.ok(loads.some((offer) => offer.meters === 60));
  assert.ok(loads.some((offer) => offer.meters === 120));
  assert.ok(loads.some((offer) => offer.meters === 220));
  assert.ok(loads.every((offer) => offer.haul));
  assert.equal(cargoFare(120), 64);
  assert.ok(cargoFare(120) > baseFare(120));
  const paid = settleFare({ meters: 120, clock: 48, perk: "none", haul: true }, quiet, 1);
  assert.equal(paid, 64);
});

test("traffic grows with the stage and a close pass pays three", () => {
  assert.deepEqual([1, 2, 3, 4].map((level) => trafficForStage(level)), [5, 6, 7, 8]);
  assert.equal(closePassPay(1.2, 10), 3);
  assert.equal(closePassPay(1.2, 8), 0);
  assert.equal(closePassPay(2, 12), 0);
  assert.equal(perkMark("hurry"), "د");
});

test("on the scooter women ride with a woman and men with a man", () => {
  for (const woman of [true, false]) for (let seed = 1; seed < 40; seed++) {
    const offers = dealScooter(seed, woman);
    assert.equal(offers.length, 10);
    assert.equal(new Set(offers.map((offer) => offer.name)).size, 10);
    for (const offer of offers) {
      assert.equal(riderVoice(offer.name) === "woman", woman, offer.name);
      assert.equal(offer.party, 1);
    }
  }
});

test("every deal has one visitor from abroad, one from the Gulf and one neighbour", () => {
  for (let seed = 1; seed < 60; seed++) for (const deal of [dealOffers(seed), dealScooter(seed, true), dealScooter(seed, false)]) {
    assert.deepEqual(["foreign", "gulf"].map((from) => deal.filter((offer) => riderFrom(offer.name) === from).length), [1, 1]);
    assert.equal(deal.filter((offer) => ["sudan", "yemen", "somalia"].includes(riderFrom(offer.name))).length, 1);
    assert.equal(new Set(deal.map((offer) => offer.name)).size, 10);
  }
});

test("long trips reach 359 metres, and every metre of them pays more", () => {
  for (const deal of [dealOffers(5), dealCargo(5), dealDelivery(5), dealScooter(5, true)]) {
    assert.equal(deal.length, 10);
    assert.deepEqual([...new Set(deal.map((offer) => offer.meters))].sort((a, b) => a - b), [60, 120, 220, 290, 359]);
  }
  for (const fare of [baseFare, cargoFare]) {
    assert.ok(fare(359) / 359 > fare(290) / 290 && fare(290) / 290 > fare(220) / 220);
  }
});

test("on the Pyramids street the four longest trips belong to guests, and visitors pay more", () => {
  const met = new Set<string>();
  for (let seed = 1; seed < 60; seed++) for (const deal of [dealOffers(seed, true), dealScooter(seed, true, true), dealScooter(seed, false, true)]) {
    assert.equal(new Set(deal.map((offer) => offer.name)).size, 10);
    for (const offer of deal) {
      assert.equal(riderFrom(offer.name) !== "egypt", offer.meters >= 290, `${seed} ${offer.name}`);
      met.add(riderFrom(offer.name));
      assert.equal(guestPays(offer), riderFrom(offer.name) === "egypt" ? 1 : GUEST_FARE);
    }
    assert.equal(deal.filter((offer) => riderFrom(offer.name) === "foreign").length, 2);
  }
  assert.equal(met.size, 6);
  const guest = dealOffers(3, true).find((offer) => offer.meters === 359)!;
  const there = sendToGiza(guest, 640);
  assert.deepEqual([there.meters, there.dest, there.giza], [640, "الأهرامات", true]);
  assert.ok(baseFare(640) / 640 >= baseFare(359) / 359 && there.clock > guest.clock);
  assert.equal(sendToGiza(guest, null).meters, 359);
  const local = dealOffers(3, true).find((offer) => offer.meters === 60)!;
  assert.equal(sendToGiza(local, 640), local);
});

test("a long trip pays by the meter, and a third more when nothing was hit", () => {
  assert.equal(baseFare(359), 180);
  assert.equal(baseFare(659, 0.5), 330);
  const trip = { seconds: 90, hits: 0, drifts: 0, horned: false };
  const offer = { meters: 659, rate: 0.5, clock: 100, perk: "none" as const };
  assert.equal(settleFare(offer, trip, 1), 429);
  assert.equal(settleFare(offer, { ...trip, hits: 1 }, 1), 330);
  assert.equal(settleFare({ ...offer, meters: 359 }, trip, 1), 180);
});

test("the country road has trips of five to eight hundred meters, and some cross to another road", () => {
  const far = dealOffers(4).map((offer, i) => sendFar(offer, i)).filter((offer) => offer.meters > 400);
  assert.ok(far.length >= 3);
  for (const offer of far) assert.ok(offer.meters >= 500 && offer.meters <= 800 && offer.clock > 100);
  const across = sendAcross(dealOffers(4)[0]!, ["haram"], 630, 430, 1);
  assert.equal(across.meters, 630);
  assert.equal(across.dest, "الأهرامات");
  assert.deepEqual(across.via, { way: ["haram"], rest: 430 });
});

test("the ring road pays by the kilometer, to an exit or into the town behind it", () => {
  const offer = dealOffers(4)[0]!;
  const stop = sendOnRing(offer, { exit: 3, road: null }, 1300, 0, 1);
  assert.equal(stop.dest, "نزلة التجمع الخامس");
  assert.equal(stop.via, undefined);
  assert.equal(tripFare({ ...stop, party: 1 }), 651);
  const town = sendOnRing(offer, { exit: 2, road: "road9" }, 900, 200, 1);
  assert.deepEqual(town.via, { way: ["road9"], rest: 200 });
  assert.equal(town.dest, "المعادي");
  // The slowest tuk-tuk makes it in time.
  for (const trip of [stop, town]) assert.ok(trip.meters / 10.2 < trip.clock);
  assert.match(sendAcross(offer, ["ring", "ninety"], 1200, 200, 1).ask, /الدائري/);
});
