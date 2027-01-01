import assert from "node:assert/strict";
import { test } from "node:test";
import { CONTRACTS, SHIFTS, WORK_SAID, closeShift, deliver, nearest, newSocial, offered, putOff, readSocial, sign, slotsAt, startWork, suits, workHere, type Social } from "./contracts.ts";
import { HOOD_SAID, earnHood, friendPrice, hoodOf, readHoods, worthOf } from "./hoods.ts";
import { RIDES } from "./profile.ts";
import { CAIRO_TRACKS } from "./streets.ts";
import { CLIPS, clipName } from "./voice-clips.ts";

const good = { hits: 0, late: false, stars: 5, meters: 400, pay: 100 };
const known = (road: string, standing: number): Social => ({ ...newSocial(), hoods: { [road]: standing } });

test("a road gets to know whoever works well on it", () => {
  assert.equal(worthOf({ clean: true, stars: 5, regular: false, lost: false }), 2);
  assert.equal(worthOf({ clean: false, stars: 4, regular: false, lost: false }), -1);
  assert.equal(worthOf({ clean: true, stars: 5, regular: true, lost: true }), -2);
  let hoods = {};
  const risen: string[] = [];
  for (let i = 0; i < 60; i++) {
    const next = earnHood(hoods, "shubra", 2);
    hoods = next.hoods;
    if (next.risen) risen.push(next.risen);
  }
  assert.deepEqual(hoods, { shubra: 100 });
  assert.deepEqual(risen, ["وش مألوف", "ابن المنطقة", "كبير المنطقة"]);
  assert.deepEqual(earnHood({}, "shubra", -5).hoods, { shubra: 0 });
  assert.equal(hoodOf(49).name, "وش مألوف");
  assert.equal(friendPrice(100, 10), 100);
  assert.equal(friendPrice(100, 20), 95);
  assert.equal(friendPrice(100, 90), 85);
  assert.deepEqual(readHoods({ shubra: 500, haram: "x", "<b>": 4 }), { shubra: 100 });
});

test("every contract is on a real road with a real vehicle", () => {
  for (const item of CONTRACTS) {
    assert.ok(CAIRO_TRACKS.some((track) => track.id === item.road), item.road);
    assert.ok(item.rides.every((ride) => RIDES.includes(ride)));
    assert.ok(item.rank >= 2 && slotsAt(item.rank) > 0);
  }
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(slotsAt), [0, 1, 1, 2, 3, 3]);
});

test("a company asks for whoever has the rank and the standing, one at a time", () => {
  assert.equal(offered(known("shubra", 90), 1, "shubra"), null);
  assert.equal(offered(known("shubra", 19), 2, "shubra"), null);
  assert.equal(offered(known("shubra", 20), 2, "hara")!.id, "factory");
  const two: Social = { ...newSocial(), hoods: { shubra: 30, mehwar: 60 } };
  assert.equal(offered(two, 2, "hara")!.id, "homes");
  assert.equal(offered(two, 2, "shubra")!.id, "factory");
  const signed = sign(two, "factory", 2);
  assert.equal(offered(signed, 2, "shubra"), null);
  assert.equal(offered(signed, 4, "shubra")!.id, "homes");
  assert.equal(sign(signed, "homes", 2), signed);
  const later = putOff(two, "factory");
  assert.equal(offered(later, 2, "shubra")!.id, "homes");
  assert.equal(offered(closeShift(later).social, 2, "shubra")!.id, "factory");
  assert.equal(nearest(known("ninety", 45), 3).id, "company");
});

test("a contract is signed, finished and paid once, even if the game is closed in the middle", () => {
  let social = sign(known("shubra", 20), "factory", 2);
  assert.equal(workHere(social, "shubra", "cargo")[0]!.id, "factory");
  assert.equal(workHere(social, "shubra", "tuk").length, 0);
  let paid = 0;
  for (let i = 0; i < 6; i++) {
    social = readSocial(JSON.stringify(social));
    const next = deliver(social, "factory", good);
    assert.ok(next.counted);
    social = next.social;
    paid += next.bonus;
  }
  assert.equal(paid, 210);
  assert.equal(deliver(social, "factory", good).bonus, 0);
  assert.equal(offered(social, 2, "shubra"), null);
});

test("a trip that broke the rule is not counted, but it is paid", () => {
  const social = sign(known("shubra", 20), "factory", 2);
  const next = deliver(social, "factory", { ...good, hits: 1 });
  assert.ok(!next.counted);
  assert.deepEqual(next.social.contracts, [{ id: "factory", trips: 0, shifts: 0, money: 100 }]);
  const hotel = CONTRACTS.find((item) => item.id === "hotel")!;
  assert.ok(suits(hotel, { meters: 100, guest: true }) && !suits(hotel, { meters: 100, guest: false }));
});

test("three shifts are the end of it: standing is lost, and no money", () => {
  let social = sign(known("shubra", 25), "factory", 2);
  for (let i = 0; i < SHIFTS; i++) {
    assert.deepEqual(closeShift(social).lost, []);
    social = startWork(social, "factory");
  }
  const over = closeShift(social);
  assert.equal(over.lost[0]!.id, "factory");
  assert.equal(over.social.hoods.shubra, 15);
  assert.equal(over.social.contracts.length, 0);
  // A shift somewhere else is not one of the three.
  assert.deepEqual(closeShift(sign(known("shubra", 25), "factory", 2)).lost, []);
});

test("an old save, or a broken one, opens clean", () => {
  assert.deepEqual(readSocial(null), newSocial());
  assert.deepEqual(readSocial("{{"), newSocial());
  const odd = readSocial(JSON.stringify({ contracts: [{ id: "factory", trips: 99, shifts: -4, money: "x" }, { id: "factory" }, { id: "nobody" }], cooldown: { hotel: 50, x: 2 } }));
  assert.deepEqual(odd, { hoods: {}, contracts: [{ id: "factory", trips: 5, shifts: 0, money: 0 }], cooldown: { hotel: 3 } });
});

test("driving stays most of the income over a hundred shifts", () => {
  let social = known("shubra", 60);
  let driving = 0;
  let extra = 0;
  for (let shift = 0; shift < 100; shift++) {
    const item = offered(social, 2, "shubra");
    if (item) social = sign(social, item.id, 2);
    for (let trip = 0; trip < 12; trip++) {
      driving += 180;
      if (trip > 3 || !workHere(social, "shubra", "cargo").length) continue;
      extra += 36;
      const next = deliver(social, "factory", { ...good, pay: 216 });
      social = next.social;
      extra += next.bonus;
    }
    social = closeShift(social).social;
  }
  assert.ok(extra > 0 && extra / (driving + extra) < 0.2, `${extra / (driving + extra)}`);
});

test("what the road and the companies say is recorded", () => {
  for (const { man, woman } of HOOD_SAID) assert.ok(CLIPS.has(clipName("man", man)) && CLIPS.has(clipName("woman", woman)), man);
  for (const text of Object.values(WORK_SAID)) assert.ok(CLIPS.has(clipName("man", text)), text);
});
