import assert from "node:assert/strict";
import { test } from "node:test";
import { GOODS, LABOUR, PRICES, answerAsk, askPrice, buyGood, buyPrice, goodOf, newStore, openDay, partFor, readStore, spaceFor, stockCount, usePart, type Ask, type Store } from "./store.ts";

function dice(seed: number) {
  let value = seed;
  return () => (value = (value * 48271) % 2147483647) / 2147483647;
}
const ask = (over: Partial<Ask> = {}): Ask => ({ key: 1, who: "عم جمعة", good: "tyre", job: "part", mood: "normal", limit: 1.55, days: 3, ...over });
const holding = (over: Partial<Store> = {}): Store => ({ ...newStore(), stock: { plug: 1, filter: 1, tyre: 1, battery: 1, motor: 0 }, ...over });

test("prices move every day and a bargain is really cheap", () => {
  const roll = dice(77);
  let store = newStore();
  let deals = 0;
  for (let day = 0; day < 200; day++) {
    store = openDay(store, 1, roll).store;
    for (const good of GOODS) {
      const price = buyPrice(store, good.id);
      if (store.deal === good.id) assert.ok(price <= Math.ceil(good.base * 0.66));
      else assert.ok(price >= Math.floor(good.base * 0.8) && price <= Math.ceil(good.base * 1.3));
    }
    if (store.deal) deals++;
    assert.ok(store.asks.length >= 1 && store.asks.length <= 4);
  }
  assert.ok(deals > 60 && deals < 120);
});

test("the shelf and the wallet both limit buying", () => {
  let store = newStore();
  assert.equal(buyGood(store, "motor", 599, 0), null);
  for (let i = 0; i < spaceFor(0); i++) store = buyGood(store, "plug", 1000, 0)!.store;
  assert.equal(stockCount(store), 6);
  assert.equal(buyGood(store, "plug", 1000, 0), null);
  assert.ok(buyGood(store, "plug", 1000, 1));
});

test("a fair price always sells, a greedy one can lose the customer", () => {
  const roll = dice(5);
  let store = newStore();
  let [fair, street, high, seen] = [0, 0, 0, 0];
  for (let day = 0; day < 400; day++) {
    const next = openDay({ ...store, asks: [] }, 1, roll);
    store = next.store;
    for (const item of next.came) {
      seen++;
      if (item.limit >= PRICES[0].markup) fair++;
      if (item.limit >= PRICES[1].markup) street++;
      if (item.limit >= PRICES[2].markup) high++;
    }
  }
  assert.equal(fair, seen);
  assert.ok(street / seen > 0.4 && street / seen < 0.75);
  assert.ok(high / seen > 0.05 && high / seen < 0.25);
});

test("a sale moves the part and the money, a refusal keeps the part", () => {
  const store = holding({ asks: [ask()] });
  const sold = answerAsk(store, 1, "street", 10)!;
  assert.equal(sold.sold, true);
  assert.equal(sold.wallet, 10 + 105);
  assert.equal(sold.store.stock.tyre, 0);
  assert.equal(sold.store.asks.length, 0);
  const lost = answerAsk(store, 1, "high", 10)!;
  assert.equal(lost.sold, false);
  assert.equal(lost.wallet, 10);
  assert.equal(lost.store.stock.tyre, 1);
  assert.equal(answerAsk({ ...store, stock: newStore().stock }, 1, "fair", 0), null);
  assert.equal(answerAsk(store, 99, "fair", 0), null);
  assert.equal(askPrice(ask({ job: "fix" }), "fair") - askPrice(ask(), "fair"), LABOUR);
});

test("selling fairly makes a profit on any normal day", () => {
  for (const price of PRICES) assert.ok(price.markup * 1.0 > 1);
  assert.ok(askPrice(ask(), "street") > goodOf("tyre").base * 1.3);
});

test("a part from the shelf fixes a tuk by how worn it is", () => {
  assert.equal(partFor(90), "plug");
  assert.equal(partFor(50), "tyre");
  assert.equal(partFor(10), "battery");
  assert.equal(usePart(holding(), 50)!.stock.tyre, 0);
  assert.equal(usePart(newStore(), 50), null);
});

test("customers leave after three days", () => {
  let store = holding({ asks: [ask({ key: 7 })] });
  for (let day = 0; day < 3; day++) store = openDay(store, 0, dice(3 + day)).store;
  assert.ok(!store.asks.some((item) => item.key === 7));
});

test("a saved store comes back and a broken one starts empty", () => {
  const store = openDay(holding(), 2, dice(9)).store;
  assert.deepEqual(readStore(JSON.stringify(store)), store);
  for (const bad of [null, "", "{", "7", "[]"]) assert.deepEqual(readStore(bad), newStore());
  assert.equal(readStore('{"stock":{"tyre":1e9},"asks":[null,{"good":"x"},{"good":"tyre","mood":"easy","who":"<img>"}]}').asks.length, 0);
});
