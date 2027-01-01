import assert from "node:assert/strict";
import { test } from "node:test";
import { BROKEN, DRIVERS, GARAGES, SAFE_DAYS, WORK_DAY, collect, fixPrice, fixTuk, growGarage, hire, inSafe, journey, PLAN, canPlan, crowdShare, onPlan, payOn, payPlans, payoff, planFor, postTo, settle, newFleet, readFleet, slotsLeft, tukPrice, workOn, type Fleet } from "./fleet.ts";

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

test("a garage on instalments: a part now, ten shifts, and never more than was said", () => {
  const fleet = withOne();
  const price = GARAGES[1].price;
  const { down, left, share } = planFor(price);
  assert.equal(down, 7500);
  assert.equal(left, 19250);
  assert.equal(onPlan(fleet, "garage", down - 1, 5, 3), null);
  assert.equal(onPlan(fleet, "garage", down, 5, 1), null);
  const bought = onPlan(fleet, "garage", down + 100, 5, 2)!;
  assert.equal(bought.wallet, 100);
  assert.equal(bought.fleet.garage, 1);
  assert.ok(!canPlan(bought.fleet, 3, 5000) && canPlan(bought.fleet, 4, 5000));
  let now = { fleet: bought.fleet, wallet: 50_000 };
  let shifts = 0;
  let paid = 0;
  while (now.fleet.plans.length && shifts < 50) {
    const next = payPlans(now.fleet, now.wallet);
    now = next;
    paid += next.paid;
    shifts += 1;
  }
  assert.equal(shifts, PLAN.parts);
  assert.equal(paid, left);
  assert.equal(now.wallet, 50_000 - left);
  assert.ok(share * PLAN.parts >= left);
});

test("whoever is short pays what he can, keeps money for petrol, and owes nothing extra", () => {
  const { fleet } = onPlan(withOne(), "garage", 7500, 5, 2)!;
  const poor = payPlans(fleet, 300);
  assert.equal(poor.paid, 250);
  assert.equal(poor.wallet, PLAN.pocket);
  assert.equal(poor.fleet.plans[0]!.left, 19250 - 250);
  assert.equal(payPlans(fleet, 20).wallet, 20);
  // The safe goes first.
  const rich = { ...fleet, shop: 1000, tuks: fleet.tuks.map((tuk) => ({ ...tuk, safe: 500 })) };
  const safe = payPlans(rich, 1000);
  assert.equal(safe.paid, 1925);
  assert.equal(inSafe(safe.fleet), 0);
  assert.equal(safe.wallet, 1000 - 425);
});

test("paying early saves the fee, and a plan comes back from the save", () => {
  const { fleet } = onPlan(withOne(), "garage", 7500, 5, 2)!;
  assert.equal(payoff(fleet.plans[0]!), 17500);
  assert.equal(settle(fleet, 0, 17499), null);
  assert.deepEqual(settle(fleet, 0, 17600), { fleet: { ...fleet, plans: [] }, wallet: 100 });
  assert.deepEqual(readFleet(JSON.stringify(fleet)).plans, fleet.plans);
  assert.deepEqual(readFleet(JSON.stringify({ ...fleet, plans: [{ title: "<b>", left: 10, share: 5 }, { left: -4 }] })).plans, [{ title: "توك جديد", left: 10, share: 5 }]);
  const { plans: _, ...old } = fleet;
  assert.deepEqual(readFleet(JSON.stringify(old)).plans, []);
});

test("even the biggest garage earns less than a good driver does himself", () => {
  let fleet = newFleet();
  for (let size = 1; size <= 10; size++) {
    while (fleet.garage < 3 && slotsLeft(fleet) <= 0) fleet = growGarage(fleet, 1e6)!.fleet;
    fleet = hire(fleet, "steady", 1e6, 5)!.fleet;
  }
  const net = (known: number) => {
    let now: Fleet = { ...fleet, tuks: fleet.tuks.map((tuk) => ({ ...tuk, hood: "shubra" })) };
    let purse = 0;
    for (let shift = 0; shift < 100; shift++) {
      now = workOn(now, 600, () => known).fleet;
      const taken = collect(now, purse);
      if (taken) ({ fleet: now, wallet: purse } = taken);
      now.tuks.forEach((_, i) => {
        const fixed = fixTuk(now, i, purse);
        if (fixed) ({ fleet: now, wallet: purse } = fixed);
      });
    }
    return Math.round(purse / 100);
  };
  const driving = 4000;
  if (process.env.SHOW) console.log(net(0), net(100));
  assert.ok(net(0) / (net(0) + driving) < 0.4, String(net(0)));
  assert.ok(net(100) / (net(100) + driving) < 0.45, String(net(100)));
  assert.equal(crowdShare(3), 1);
  for (let n = 3; n < 10; n++) assert.ok(crowdShare(n + 1) * (n + 1) > crowdShare(n) * n);
});
