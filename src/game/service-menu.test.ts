import assert from "node:assert/strict";
import { test } from "node:test";
import { CLIPS, clipName } from "./voice-clips.ts";
import { FISH_WELCOME, STOP_HOLD, buyDeal, dealsFor, holdStop, insideBay, type Bay, type Kit } from "./service-menu.ts";

const kit: Kit = { wallet: 200, fuel: 40, condition: 50, food: 20, nitro: 0.1, steady: 0, patience: 0, fresh: 0, errand: false, tyres: 100, oil: 0 };
const bay: Bay = { id: "gas@0", kind: "gas", x: 10, z: 0, rx: 1, rz: 0, tx: 0, tz: -1, s: 0 };

test("only a vehicle whose middle is on the paint is in the bay", () => {
  assert.equal(insideBay(bay, 10, 0), true);
  assert.equal(insideBay(bay, 11.1, 1.7), true);
  assert.equal(insideBay(bay, 11.4, 0), false);
  assert.equal(insideBay(bay, 10, 2), false);
});

test("the menu waits for a full stop that lasts", () => {
  let held = 0;
  for (let i = 0; i < 20; i++) held = holdStop(held, true, 0, 1 / 60);
  assert.ok(held < STOP_HOLD);
  held = holdStop(held, true, 1, 1 / 60);
  assert.equal(held, 0);
  for (let i = 0; i < 25; i++) held = holdStop(held, true, 0.1, 1 / 60);
  assert.ok(held >= STOP_HOLD);
  assert.equal(holdStop(held, false, 0, 1 / 60), 0);
});

test("fuel is priced by what is missing and a part fill never beats a full one", () => {
  const deals = dealsFor("gas", { ...kit, fuel: 0 });
  assert.deepEqual(deals.map((deal) => deal.id), ["full", "g20", "g50"]);
  assert.ok(deals[0]!.price > 50);
  assert.ok(dealsFor("gas", { ...kit, fuel: 80 }).every((deal) => deal.price <= dealsFor("gas", { ...kit, fuel: 80 })[0]!.price));
  assert.equal(dealsFor("gas", { ...kit, fuel: 99 }).length, 0);
});

test("a nearly empty wallet can still buy a little fuel or repair", () => {
  for (const kind of ["gas", "fix"] as const) {
    const poor = { ...kit, wallet: 4, fuel: 5, condition: 10 };
    const deal = dealsFor(kind, poor).find((item) => item.id === "rest")!;
    const after = buyDeal(poor, deal)!;
    assert.equal(after.wallet, 0);
    assert.ok(after.fuel > poor.fuel || after.condition > poor.condition);
  }
});

test("repair is full or half the damage", () => {
  const [full, half] = dealsFor("fix", kit);
  assert.equal(buyDeal(kit, full!)!.condition, 100);
  assert.equal(buyDeal(kit, half!)!.condition, 75);
});

test("nothing is sold for more than the wallet holds", () => {
  const poor = { ...kit, wallet: 6 };
  const foul = dealsFor("food", poor)[0]!;
  assert.equal(buyDeal(poor, foul), null);
  assert.equal(buyDeal({ ...kit, wallet: 7 }, foul)!.food, 60);
});

test("the shelf hides what is already on board", () => {
  assert.equal(dealsFor("market", kit).length, 5);
  assert.equal(dealsFor("market", { ...kit, errand: true, fresh: 3 }).length, 3);
});

test("worn tyres and old oil show up at the workshop", () => {
  const parts = { engine: 0, tyres: 0, brakes: 0, tank: 0, seat: 0, lights: 0, speaker: 0 };
  const worn = { ...kit, condition: 100, tyres: 10, oil: 21 };
  assert.deepEqual(dealsFor("fix", worn, parts).map((deal) => deal.id), ["tyres", "oil"]);
  assert.equal(dealsFor("fix", { ...worn, tyres: 100, oil: 2 }, parts).length, 0);
  assert.equal(dealsFor("fix", { ...worn, oil: 30 }, parts)[1]!.name, "عمرة مكنة");
});

test("the koshary cart sells its own meals, and the chili fills the nitro", () => {
  const deals = dealsFor("food", kit, undefined, "koshary");
  assert.deepEqual(deals.map((deal) => deal.id), ["small", "large", "hot"]);
  assert.equal(buyDeal(kit, deals[0]!)!.food, 70);
  const hot = buyDeal(kit, deals[2]!)!;
  assert.equal(hot.food, 100);
  assert.equal(hot.nitro, 1);
  assert.equal(hot.wallet, 168);
  assert.equal(dealsFor("food", { ...kit, food: 96 }, undefined, "koshary").length, 0);
  assert.equal(dealsFor("food", kit)[0]!.id, "foul");
});

test("fish is dear, fills for longer, and gives more nitro than a full bottle", () => {
  const rich = { ...kit, wallet: 500 };
  const fish = dealsFor("food", rich, undefined, "fish");
  const others = [...dealsFor("food", rich), ...dealsFor("food", rich, undefined, "koshary")];
  assert.deepEqual(fish.map((deal) => deal.price), [25, 45, 65]);
  assert.ok(fish.at(-1)!.price > Math.max(...others.map((deal) => deal.price)));
  const best = buyDeal(rich, fish.at(-1)!)!;
  assert.deepEqual([best.food, best.nitro, best.steady], [100, 2, 360]);
  for (const deal of others) assert.equal(buyDeal(rich, deal)!.steady, 0);
});

test("a smaller dish never takes away what a better one gave", () => {
  const full = { ...kit, wallet: 500, food: 50, nitro: 1.8, steady: 300 };
  const shrimp = buyDeal(full, dealsFor("food", full, undefined, "fish")[0]!)!;
  assert.deepEqual([shrimp.nitro, shrimp.steady], [1.8, 300]);
  assert.equal(dealsFor("food", { ...full, food: 99 }, undefined, "fish").length, 0);
});

test("the fish seller's welcome is recorded", () => assert.ok(CLIPS.has(clipName("man", FISH_WELCOME))));
