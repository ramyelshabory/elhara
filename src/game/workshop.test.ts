import assert from "node:assert/strict";
import { test } from "node:test";
import { OIL_DUE, OIL_HOT, PARTS, buyPart, fareWith, newWorkshop, nextStep, oilPrice, oilState, readWorkshop, tipWith, tukRating, tuneStats, tyreWear, wearLook, wearPace, type Workshop } from "./workshop.ts";

const stats = { accel: 8, brake: 14, max: 10, drag: 3, turn: 1.5, radius: 1.2 };

function maxed() {
  let shop: Workshop = { ...newWorkshop(), tyres: 0 };
  let spent = 0;
  for (const card of PARTS) {
    while (nextStep(shop, card.id)) {
      const bought = buyPart(shop, card.id, 1e6)!;
      spent += 1e6 - bought.wallet;
      shop = bought.shop;
    }
  }
  return { shop, spent };
}

test("each step costs more than the one before and is bought in order", () => {
  for (const card of PARTS) for (let i = 1; i < card.steps.length; i++) assert.ok(card.steps[i]!.price > card.steps[i - 1]!.price, card.id);
  const shop = newWorkshop();
  assert.equal(buyPart(shop, "engine", 899), null);
  const after = buyPart(shop, "engine", 1000)!;
  assert.equal(after.wallet, 100);
  assert.equal(after.shop.parts.engine, 1);
  assert.equal(shop.parts.engine, 0);
});

test("a full build is a long goal and ends as a master's tuk", () => {
  const { shop, spent } = maxed();
  assert.ok(spent > 10_000 && spent < 20_000);
  assert.equal(shop.tyres, 100);
  assert.equal(tukRating(newWorkshop()).stars, 1);
  const styled = wearLook(wearLook(shop, "paint", "red", 1000)!.shop, "sticker", "nour", 1000)!.shop;
  assert.equal(tukRating(styled).stars, 5);
  assert.equal(tukRating(styled).title, "توكتوك معلمين");
});

test("upgrades change the drive and the pay", () => {
  const { shop } = maxed();
  const tuned = tuneStats(stats, shop.parts);
  assert.ok(tuned.max > stats.max && tuned.brake > stats.brake && tuned.turn > stats.turn);
  assert.deepEqual(tuneStats(stats, newWorkshop().parts), stats);
  assert.equal(fareWith(100, newWorkshop(), 1), 100);
  assert.ok(fareWith(100, shop, 1) > fareWith(100, shop, 0));
  assert.equal(tipWith(10, shop, "hurry"), 23);
  assert.equal(tipWith(10, shop, "calm"), 12);
});

test("paint is paid for once", () => {
  const first = wearLook(newWorkshop(), "paint", "blue", 300)!;
  assert.equal(first.wallet, 50);
  const back = wearLook(first.shop, "paint", "", 50)!;
  assert.equal(wearLook(back.shop, "paint", "blue", 0)!.shop.paint, "blue");
  assert.equal(wearLook(back.shop, "paint", "red", 0), null);
});

test("careful driving saves tyres and a bad tyre slows the tuk", () => {
  const parts = newWorkshop().parts;
  const shift = (drifting: boolean) => tyreWear(parts, 8, drifting, false, 600);
  assert.ok(shift(false) < 30);
  assert.ok(tyreWear(parts, 8, true, false, 120) > 60);
  assert.ok(tyreWear({ ...parts, tyres: 2 }, 8, true, false, 120) < 45);
  assert.equal(wearPace(100, 0), 1);
  assert.ok(wearPace(0, 0) < wearPace(10, 0));
});

test("skipping the oil change costs much more later", () => {
  assert.equal(oilState(OIL_DUE - 1), "ok");
  assert.equal(oilState(OIL_DUE), "due");
  assert.equal(oilState(OIL_HOT), "hot");
  assert.ok(oilPrice(OIL_HOT) > oilPrice(OIL_DUE) * 4);
  assert.ok(wearPace(100, OIL_HOT) < 0.8);
});

test("a save survives a round trip and a broken one starts fresh", () => {
  const { shop } = maxed();
  assert.deepEqual(readWorkshop(JSON.stringify(shop)), shop);
  for (const bad of [null, "", "{", "[]", "null", '"x"']) assert.deepEqual(readWorkshop(bad), newWorkshop());
  const odd = readWorkshop('{"parts":{"engine":99,"seat":"x"},"tyres":-4,"oil":1e9,"paint":"red","looks":["zzz"]}');
  assert.equal(odd.parts.engine, 2);
  assert.equal(odd.parts.seat, 0);
  assert.equal(odd.tyres, 0);
  assert.equal(odd.oil, 99);
  assert.equal(odd.paint, "");
});
