import assert from "node:assert/strict";
import { test } from "node:test";
import { countDaily, dailyCash, dailyOf, dailyText, readDaily, type DailyTrip } from "./daily.ts";
import { RIDES } from "./profile.ts";
import { ROAD_NAMES } from "./junction.ts";
import { CAIRO_TRACKS } from "./streets.ts";

const day = (n: number) => new Date(Date.UTC(2027, 0, 1 + n)).toISOString().slice(0, 10);
const good = (date: string): DailyTrip => ({ road: dailyOf(date).road, ride: dailyOf(date).ride, clean: true, far: true, stars: 5, guest: true });

test("the same task for everybody on the same day, and another one tomorrow", () => {
  for (let n = 0; n < 400; n++) {
    const [now, next] = [dailyOf(day(n)), dailyOf(day(n + 1))];
    assert.deepEqual(now, dailyOf(day(n)));
    assert.notEqual(now.road, next.road);
    assert.ok(now.goal >= 3 && now.goal <= 30 && dailyText(now).length > 5);
    assert.ok(["hara", "corniche"].includes(now.road) || CAIRO_TRACKS.some((track) => track.id === now.road), now.road);
    if (now.kind === "guest") assert.equal(now.road, "haram");
    if (now.ride === "bus" || now.ride === "micro") assert.ok(now.kind === "drops" || now.kind === "clean");
  }
  const rides = new Set(Array.from({ length: 24 }, (_, n) => dailyOf(day(n)).ride));
  assert.equal(rides.size, RIDES.length);
  assert.ok(ROAD_NAMES.ring);
});

test("it pays once, at the last delivery, and only for the right road and vehicle", () => {
  let state = readDaily(null, day(3));
  const { goal, cash } = dailyOf(day(3));
  assert.ok(!countDaily(state, { ...good(day(3)), road: "nowhere" }).moved);
  let paid = 0;
  for (let i = 0; i < goal + 5; i++) {
    const next = countDaily(readDaily(JSON.stringify(state), day(3)), good(day(3)));
    state = next.state;
    paid += next.cash;
  }
  assert.equal(paid, cash);
  assert.ok(state.done && state.streak === 1);
});

test("days in a row pay more, and a missed one starts again", () => {
  let state = readDaily(null, day(0));
  const pay: number[] = [];
  for (const n of [0, 1, 2, 4]) {
    state = readDaily(JSON.stringify(state), day(n));
    for (let i = 0; i < 40 && !state.done; i++) state = countDaily(state, good(day(n))).state;
    pay.push(state.streak);
  }
  assert.deepEqual(pay, [1, 2, 3, 1]);
  const daily = dailyOf(day(2));
  assert.equal(dailyCash(daily, 7), daily.cash * 2);
  assert.equal(dailyCash(daily, 70), daily.cash * 2);
  assert.deepEqual(readDaily("{]", day(1)), readDaily(null, day(1)));
});
