import assert from "node:assert/strict";
import { test } from "node:test";
import { EXITS } from "./junction.ts";
import { onServiceBay, stationMarks } from "./pits.ts";
import { SET_DOWN, beyond, ringLeg, ringPace, ringTrip, waiting } from "./ring.ts";

const LONG = 4000;

test("one station before each exit on the ring road, and the old roads keep theirs", () => {
  const marks = stationMarks(LONG);
  assert.equal(marks.length, EXITS.length);
  for (let i = 1; i < marks.length; i++) assert.ok(Math.abs(marks[i]! - marks[i - 1]! - LONG / 6) < 1);
  assert.deepEqual(stationMarks(600), [48, 198, 348, 498]);
  assert.equal(stationMarks(1570).length, 10);
});

test("riders wait in the lay-bys only, ahead of the driver, and never on a bay", () => {
  const marks = stationMarks(LONG);
  for (const along of [0, 70, 84, 1500, 3990, 9000]) {
    const spots = waiting(along, LONG, 8);
    assert.equal(spots.length, 8);
    spots.forEach((spot, i) => {
      assert.ok(spot.s > along + 14 && (i === 0 || spot.s > spots[i - 1]!.s + 5));
      const here = spot.s % LONG;
      const exitAt = LONG * (spot.exit / 6 + 0.036);
      const toExit = (exitAt - here + LONG) % LONG;
      // Before the exit in the lay-by, or right past the exit before it.
      assert.ok(toExit > 20 && toExit < LONG / 6 - 20, `${here} ${toExit}`);
      assert.ok(!onServiceBay(here, LONG));
    });
  }
  for (const mark of marks) assert.ok(!onServiceBay(mark + SET_DOWN, LONG));
  // Nobody drives far to find the next one.
  for (let along = 0; along < LONG; along += 50) assert.ok(waiting(along, LONG, 1)[0]!.s - along < 560);
});

test("nobody asks for a place behind the driver", () => {
  for (let exit = 0; exit < 6; exit++)
    for (let turn = 0; turn < 12; turn++) {
      const trip = ringTrip(exit, turn);
      const ahead = (trip.exit - exit + 6) % 6;
      assert.ok(ahead <= 2);
      // A stop in the same lay-by would be no trip at all.
      if (!trip.road) assert.ok(ahead > 0);
      else assert.equal(trip.road, EXITS[trip.exit]);
    }
  assert.equal(beyond("road9", 0), "ninety");
  assert.equal(beyond("country", 1), "haram");
  assert.equal(beyond("hara", 0), null);
  assert.equal(ringLeg("road9", "ninety", LONG), 667);
  assert.equal(ringLeg("country", "haram", LONG), 1333);
});

test("the left lanes are the fast ones", () => {
  for (let lane = 1; lane < 5; lane++) for (let turn = 0; turn < 5; turn++) assert.ok(ringPace(lane, turn) < ringPace(lane - 1, turn));
});
