import assert from "node:assert/strict";
import { test } from "node:test";
import { SEATS, STOP_NAMES, busFare, busyStop, layStops, newLine, nextStop, passTime, throughDoor } from "./bus.ts";

function dice(seed: number) {
  let value = seed;
  return () => (value = (value * 48271) % 2147483647) / 2147483647;
}
const line = (seed = 7) => newLine(layStops(600, () => false), 600, dice(seed));

test("stops spread around the loop and stay off blocked ground", () => {
  const free = layStops(600, () => false);
  assert.equal(free.length, STOP_NAMES.length);
  for (let i = 1; i < free.length; i++) assert.ok(free[i]! - free[i - 1]! > 40);
  const blocked = (s: number) => s % 75 > 30 && s % 75 < 44;
  for (const s of layStops(600, blocked)) assert.equal(blocked(s), false);
});

test("nobody wants the stop they are standing at", () => {
  const bus = line();
  bus.stops.forEach((stop, i) => stop.waiting.forEach((person) => assert.notEqual(person.to, i)));
  assert.ok(busFare(0, 300, 600) > busFare(0, 75, 600));
  assert.equal(busFare(500, 50, 600), busFare(0, 150, 600));
});

test("people get off before others get on, and never more than ten ride", () => {
  const bus = line();
  bus.riders = Array.from({ length: SEATS }, (_, id) => ({ id: 100 + id, to: id < 2 ? 3 : 5, fare: 10, woman: false }));
  bus.stops[3]!.waiting = Array.from({ length: 4 }, (_, id) => ({ id: 200 + id, to: 6, fare: 8, woman: true }));
  const moves: string[] = [];
  for (let move = throughDoor(bus, 3); move; move = throughDoor(bus, 3)) {
    moves.push(move.way);
    assert.ok(bus.riders.length <= SEATS);
  }
  assert.deepEqual(moves, ["off", "off", "on", "on"]);
  assert.equal(bus.stops[3]!.waiting.length, 2);
  assert.equal(busyStop(bus, 3), false);
});

test("driving the line for ten minutes keeps moving people and nobody is lost", () => {
  const bus = line(11);
  const roll = dice(3);
  let [on, off, most] = [0, 0, 0];
  for (let lap = 0; lap < 6; lap++) {
    for (let at = 0; at < bus.stops.length; at++) {
      for (let t = 0; t < 12; t++) passTime(bus, 1, roll);
      for (let move = throughDoor(bus, at); move; move = throughDoor(bus, at)) {
        if (move.way === "on") on++;
        else {
          off++;
          assert.equal(move.person.to, at);
        }
      }
      most = Math.max(most, bus.riders.length);
      assert.equal(new Set(bus.riders.map((person) => person.seat)).size, bus.riders.length);
      for (const person of bus.riders) assert.ok(person.seat! < SEATS);
    }
  }
  assert.ok(off > 60, String(off));
  assert.equal(on - off, bus.riders.length);
  assert.ok(most >= 6 && most <= SEATS);
  for (const stop of bus.stops) assert.ok(stop.waiting.length <= 4);
});

test("the arrow points at the next stop that matters", () => {
  const bus = line();
  for (const stop of bus.stops) stop.waiting = [];
  assert.equal(nextStop(bus, 0), -1);
  bus.riders = [{ id: 1, to: 2, fare: 5, woman: false }];
  assert.equal(nextStop(bus, 0), 2);
  bus.stops[6]!.waiting = [{ id: 2, to: 1, fare: 5, woman: false }];
  assert.equal(nextStop(bus, bus.stops[2]!.s + 10), 6);
  assert.equal(nextStop(bus, bus.stops[2]!.s + 10 + 600), 6);
});
