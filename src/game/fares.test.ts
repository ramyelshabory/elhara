import assert from "node:assert/strict";
import { test } from "node:test";
import { CUSTOMERS, farePay, timeBonus } from "./fares.ts";

test("a fast drop pays more than a slow one", () => {
  assert.ok(farePay(90, 10) > farePay(90, 45));
  assert.ok(farePay(40, 50) >= 5);
});

test("quick deliveries add more time", () => {
  assert.equal(timeBonus(8), 8);
  assert.equal(timeBonus(18), 5);
  assert.equal(timeBonus(40), 1);
});

test("every order has a rider and a place", () => {
  assert.equal(CUSTOMERS.length, 6);
  for (const customer of CUSTOMERS) {
    assert.ok(customer.name.length > 1);
    assert.ok(customer.dest.length > 1);
  }
});
