import assert from "node:assert/strict";
import { test } from "node:test";
import { BACKUP_KEY, gather, glance, pack, readBackup, swap, unpack, type Bag } from "./move-save.ts";

/** A phone's storage, for the test. */
function phone(start: Bag = {}) {
  const map = new Map(Object.entries(start));
  return { get length() { return map.size; }, key: (i: number) => [...map.keys()][i] ?? null, getItem: (key: string) => map.get(key) ?? null, setItem: (key: string, value: string) => void map.set(key, value), removeItem: (key: string) => void map.delete(key) };
}
const rich: Bag = {
  "hara-profile-v2": JSON.stringify({ driverId: "d1", customName: "رامي", accounts: { tuk: { wallet: 4321 }, car: { wallet: 100 } } }),
  "hara-career-v1": JSON.stringify({ reputation: 650, totalDrops: 80 }),
  "hara-taxi-best-hara": "900",
};

test("what was earned on one phone is there on the other, and what belongs to the phone is not", async () => {
  const old = phone({ ...rich, "hara-gfx": "high", "hara-notes": "[]", other: "x" });
  const bag = gather(old);
  assert.deepEqual(bag, rich);
  const next = phone({ "hara-gfx": "low", "hara-fuel": "3" });
  const got = await unpack(`ده الكود بتاعي\n${await pack(bag)}\nمتنساش!`);
  swap(next, got!);
  assert.equal(next.getItem("hara-profile-v2"), rich["hara-profile-v2"]);
  assert.equal(next.getItem("hara-gfx"), "low");
  assert.equal(next.getItem("hara-fuel"), null);
  assert.deepEqual(readBackup(next), { "hara-fuel": "3" });
  assert.deepEqual(glance(got!), { money: 4421, drops: 80, fame: 650 });
  assert.equal(gather(next)[BACKUP_KEY], undefined);
});

test("a code broken into lines by a message still works, and one that lost a letter does not", async () => {
  const code = await pack(rich);
  assert.deepEqual(await unpack(code.replace(/(.{40})/g, "$1\n")), rich);
  const at = Math.floor(code.length / 2);
  assert.equal(await unpack(code.slice(0, at) + code.slice(at + 1)), null);
  assert.equal(await unpack(code.slice(0, at)), null);
  for (const junk of ["", "hello", "KF1.zAAAA.1", "KF1..", "{}"]) assert.equal(await unpack(junk), null);
});

test("a code made by hand brings in nothing the game does not know", async () => {
  const code = await pack({ ...rich, evil: "1", "hara-gfx": "high", "hara-taxi-best-<b>": "9", "hara-store": 5 as unknown as string });
  assert.deepEqual(await unpack(code), rich);
  assert.equal(await unpack(await pack({ "hara-fuel": "50" })), null);
});

test("a full save makes a code that fits in a message", async () => {
  const code = await pack({ ...rich, "hara-store": JSON.stringify(Array.from({ length: 200 }, (_, i) => ({ key: i, who: "عم سيد", good: "plug" }))) });
  assert.ok(code.length < 4000, String(code.length));
});

test("when there is no room, nothing is lost", async () => {
  const old = phone({ "hara-fuel": "3", "hara-profile-v2": "{}" });
  const put = old.setItem;
  old.setItem = (key, value) => {
    if (key === "hara-career-v1") throw new Error("full");
    put(key, value);
  };
  assert.throws(() => swap(old, rich));
  assert.deepEqual(gather(old), { "hara-fuel": "3", "hara-profile-v2": "{}" });
});
