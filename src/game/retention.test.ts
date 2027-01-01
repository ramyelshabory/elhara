import assert from "node:assert/strict";
import { test } from "node:test";
import { DAY_EVENTS, EID, dawned, fareToday, isFeast, mistAt, mistDensity, priceToday, rollDay } from "./economy.ts";
import { dealOffers } from "./fare-rules.ts";
import { makeHaptics } from "./haptics.ts";
import { newStitch, passClose, stitchTimes } from "./near-miss.ts";
import { ENOUGH, addRating, average, opensVip, readRatings, tripStars } from "./rating.ts";
import { REGULARS, REGULAR_SPOKEN, TRUST, afterRide, greeting, moodOf, readBonds, regularOf, sendRegular } from "./regulars.ts";
import { riderVoice } from "./rider-lines.ts";
import { CLIPS, clipName } from "./voice-clips.ts";
import { rainGrip } from "./workshop.ts";
import { WORK_DAY, collect, growGarage, hire, newFleet, readFleet, workOn } from "./fleet.ts";

test("stars follow the time, the knocks and the mood", () => {
  assert.equal(tripStars({ late: false, over: false, hits: 0, mood: 80 }), 5);
  assert.equal(tripStars({ late: true, over: false, hits: 0, mood: 80 }), 4);
  assert.ok(tripStars({ late: false, over: false, hits: 1, mood: 70 }) === 4);
  assert.equal(tripStars({ late: true, over: true, hits: 6, mood: 5 }), 1);
});

test("the important customers come at 4.8, and not after one lucky trip", () => {
  assert.equal(opensVip([5]), false);
  assert.equal(opensVip(Array(ENOUGH).fill(5)), true);
  assert.equal(opensVip([5, 5, 5, 5, 3]), false);
  let list: number[] = Array(30).fill(1);
  for (let i = 0; i < 25; i++) list = addRating(list, 5);
  assert.equal(average(list), 5);
  assert.deepEqual(readRatings('[5,9,"x",4]'), [5, 4]);
  assert.deepEqual(readRatings("{"), []);
});

test("five regulars remember the last ride, and a friend has special orders", () => {
  assert.equal(REGULARS.length, 5);
  for (const person of REGULARS) assert.equal(riderVoice(person.name), person.voice, person.name);
  let bonds = readBonds(null);
  assert.equal(moodOf(bonds.abdo!), "fresh");
  bonds = afterRide(bonds, "abdo", 1);
  assert.equal(greeting(regularOf("الأسطى عبده")!, bonds.abdo!), REGULARS[0]!.lines.bad);
  for (let i = 0; i < 9; i++) bonds = afterRide(bonds, "abdo", 5);
  assert.ok(bonds.abdo! >= TRUST && bonds.abdo! <= 5);
  const all = readBonds(JSON.stringify(Object.fromEntries(REGULARS.map((p) => [p.id, 5]))));
  const dealt = Array.from({ length: 24 }, (_, turn) => sendRegular(dealOffers(turn), all, turn)).flat();
  assert.ok(dealt.some((offer) => offer.special));
  assert.equal(new Set(dealt.map((offer) => offer.name).filter((name) => regularOf(name))).size, 5);
  for (const { voice, text } of REGULAR_SPOKEN) assert.ok(CLIPS.has(clipName(voice, text)), text);
});

test("close passes are worth x2, x3 and then x5", () => {
  assert.deepEqual([0, 1, 2, 3, 9].map(stitchTimes), [1, 2, 3, 5, 5]);
  let state = newStitch();
  const pays = [1, 2, 3].map(() => {
    const next = passClose(state);
    state = next.state;
    return next.pay;
  });
  assert.deepEqual(pays, [6, 9, 15]);
  assert.equal(state.bonus, 30);
});

test("the news of the day changes the prices it talks about, and no others", () => {
  const giza = DAY_EVENTS.find((event) => event.id === "giza")!;
  assert.equal(fareToday(giza, { road: "haram", meters: 200 }), 1.5);
  assert.equal(fareToday(giza, { road: "hara", meters: 200 }), 1);
  const school = DAY_EVENTS.find((event) => event.id === "school")!;
  assert.equal(fareToday(school, { road: "hara", meters: 60 }), 1.3);
  assert.equal(fareToday(school, { road: "hara", meters: 290 }), 1);
  const tyres = DAY_EVENTS.find((event) => event.id === "tyres")!;
  const deals = [{ id: "tyres", name: "", price: 100 }, { id: "full", name: "", price: 50 }];
  assert.deepEqual(priceToday(tyres, "fix", deals).map((deal) => deal.price), [140, 50]);
  assert.equal(rollDay("", true), EID);
  for (let i = 0; i < 50; i++) assert.notEqual(rollDay("gas", false)?.id, "gas");
  assert.ok(dawned(5.9, 6.1) && !dawned(7, 8) && !dawned(23.9, 0.1) && dawned(5, 7));
});

test("feasts are found in the calendar", () => {
  assert.equal(isFeast(new Date("2027-03-10T12:00:00Z")), true);
  assert.equal(isFeast(new Date("2027-01-01T12:00:00Z")), false);
});

test("fog lies on the country road in the morning, and xenon cuts through it", () => {
  assert.equal(mistAt(6.5, "country"), 1);
  assert.equal(mistAt(12, "country"), 0);
  assert.equal(mistAt(6.5, "hara"), 0);
  assert.ok(mistDensity(1, true) < mistDensity(1, false) / 2);
});

test("better tyres take back what the rain takes", () => {
  assert.ok(Math.abs(rainGrip(0) ** 2 - 0.7) < 0.01);
  assert.ok(rainGrip(1) > rainGrip(0) && rainGrip(2) === 1);
});

test("the phone shakes lightly for a bump, hard for a crash, and not at all when it is off", () => {
  const felt: Array<number | number[]> = [];
  const hand = makeHaptics((pattern) => felt.push(pattern));
  hand.bump();
  hand.crash();
  assert.deepEqual(felt, [30, 120]);
  for (let i = 0; i < 60; i++) hand.update(1 / 60, true);
  assert.ok(felt.length >= 5 && felt.length <= 9, String(felt.length));
  hand.toggle();
  const before = felt.length;
  hand.crash();
  assert.equal(felt.length, before);
});

test("a garage has running costs, and they come out of its safe", () => {
  let fleet = hire(newFleet(), "steady", 1e6, 5)!.fleet;
  assert.equal(workOn(fleet, WORK_DAY).fleet.books.rent, 0);
  fleet = growGarage(fleet, 1e6)!.fleet;
  for (let day = 0; day < 7; day++) fleet = workOn(fleet, WORK_DAY).fleet;
  assert.ok(fleet.books.rent > 0 && fleet.books.licence > 0);
  assert.equal(fleet.books.owed, fleet.books.rent + fleet.books.licence);
  const made = fleet.shop + fleet.tuks[0]!.safe;
  const taken = collect(fleet, 0)!;
  assert.equal(taken.wallet, made - fleet.books.owed);
  assert.equal(taken.fleet.books.owed, 0);
  assert.deepEqual(readFleet(JSON.stringify(fleet)).books, fleet.books);
});
