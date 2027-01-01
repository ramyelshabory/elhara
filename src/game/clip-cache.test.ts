import assert from "node:assert/strict";
import { test } from "node:test";
import { makeClipCache } from "./clip-cache.ts";

test("only the sounds heard last stay in memory", () => {
  const cache = makeClipCache<number>(3);
  for (const [i, name] of ["a", "b", "c"].entries()) cache.set(name, i);
  assert.equal(cache.get("a"), 0);
  cache.set("d", 3);
  assert.equal(cache.size, 3);
  assert.equal(cache.get("b"), undefined);
  assert.equal(cache.get("a"), 0);
  cache.set("a", 9);
  assert.equal(cache.size, 3);
  assert.equal(cache.get("a"), 9);
  cache.drop("a");
  assert.equal(cache.get("a"), undefined);
});
