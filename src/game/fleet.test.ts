import assert from "node:assert/strict";
import { test } from "node:test";
import { BROKEN, DRIVERS, GARAGES, SAFE_DAYS, WORK_DAY, collect, fixPrice, fixTuk, growGarage, hire, inSafe, journey, payOn, postTo, newFleet, readFleet, slotsLeft, tukPrice, workOn, type Fleet } from "./fleet.ts";

const withOne = (driver: "calm" | "steady" | "wild" = "steady") => hire(newFleet(), driver, 1e6, 5)!.fleet;

test("a second tuk needs a decent first one, money and a place", () => {
  assert.equal(hire(newFleet(), "calm", 1e6, 2), null);
  assert.equal(hire(newFleet(), "calm", tukPrice(newFleet()) - 1, 3), null);
  const done = hire(newFleet(), "calm", 3000, 3)!;
  assert.equal(done.wallet, 500);
  assert.equal(slotsLeft(done.fleet), 0);
  assert.equal(hire(done.fleet, "calm", 1e6, 5), null);
});

test("drivers bring money every day and stop when the safe is full", () => {
  const half = workOn(withOne(), WORK_DAY / 2);
  assert.equal(half.news, null);
  const day = workOn(half.fleet, WORK_DAY / 2);
  assert.equal(day.news!.earned, 90);
  const long = workOn(withOne("calm"), WORK_DAY * 40).fleet;
  assert.equal(inSafe(long), 65 * SAFE_DAYS);
  const taken = collect(long, 10)!;
  assert.equal(taken.wallet, 10 + 65 * SAFE_DAYS);
  assert.equal(inSafe(taken.fleet), 0);
  assert.equal(collect(taken.fleet, 0), null);
});

test("a wild driver breaks the tuk, and it earns nothing until it is fixed", () => {
  let fleet = withOne("wild");
  let broke = "";
  for (let day = 0; day < 9 && !broke; day++) {
    const next = workOn(fleet, WORK_DAY);
    fleet = next.fleet;
    broke = next.news!.broke[0] ?? "";
  }
  assert.equal(broke, "ميدو");
  assert.ok(fleet.tuks[0]!.health <= BROKEN);
  const before = inSafe(fleet);
  assert.equal(inSafe(workOn(fleet, WORK_DAY * 3).fleet), before);
  const fixed = fixTuk(fleet, 0, 1000)!;
  assert.equal(fixed.fleet.tuks[0]!.health, 100);
  assert.ok(workOn(fixed.fleet, WORK_DAY).news!.earned > 0);
});

test("every kind of driver is worth hiring", () => {
  for (const driver of DRIVERS) assert.ok(driver.pay - driver.wear * 3 > 40, driver.id);
});

test("the garage grows to ten, halves repairs and earns by itself", () => {
  assert.equal(growGarage(newFleet(), 1e6), null);
  let fleet = withOne();
  assert.equal(growGarage(fleet, 24_999), null);
  const price = fixPrice(fleet, 40);
  fleet = growGarage(fleet, 25_000)!.fleet;
  assert.equal(fixPrice(fleet, 40), price / 2);
  assert.equal(workOn(fleet, WORK_DAY).news!.earned, 90 + GARAGES[1].shop);
  fleet = growGarage(growGarage(fleet, 1e6)!.fleet, 1e6)!.fleet;
  while (slotsLeft(fleet) > 0) fleet = hire(fleet, "steady", 1e6, 5)!.fleet;
  assert.equal(fleet.tuks.length, 10);
  assert.equal(growGarage(fleet, 1e6), null);
});

test("the journey names the next goal", () => {
  assert.equal(journey(newFleet(), 1).step, 1);
  assert.equal(journey(withOne(), 3).step, 2);
  assert.equal(journey(growGarage(withOne(), 1e6)!.fleet, 3).step, 3);
});

test("a saved fleet comes back, and a broken save does not crash the game", () => {
  const fleet: Fleet = workOn(withOne("wild"), 500).fleet;
  assert.deepEqual(readFleet(JSON.stringify(fleet)), fleet);
  for (const bad of [null, "", "{", "3", "[]"]) assert.deepEqual(readFleet(bad), newFleet());
  const odd = readFleet('{"garage":0,"shop":9e9,"tuks":[null,{"driver":"x"},{"driver":"calm","name":"<b>","safe":9e9},{"driver":"calm"}]}');
  assert.equal(odd.tuks.length, 1);
  assert.equal(odd.tuks[0]!.name, "عم سيد");
  assert.equal(odd.shop, 0);
  assert.equal(odd.tuks[0]!.safe, 650);
});

test("a driver earns more where his boss is known, and the same as ever when he is sent nowhere", () => {
  const sent = postTo(withOne(), 0, "shubra");
  assert.equal(workOn(sent, WORK_DAY, () => 100).news!.earned, 113);
  assert.equal(workOn(sent, WORK_DAY, () => 0).news!.earned, 90);
  assert.equal(workOn(withOne(), WORK_DAY, () => 100).news!.earned, 90);
  assert.equal(payOn(100, 400), 125);
  assert.equal(readFleet(JSON.stringify(sent)).tuks[0]!.hood, "shubra");
  assert.deepEqual(postTo(sent, 0, ""), withOne());
});
