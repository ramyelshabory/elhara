import assert from "node:assert/strict";
import test from "node:test";
import { CALL_AT, HAIL_REACH, MICRO_SEATS, MICRO_SPOKEN, OFF_PAST, ahead, microDoor, microGoal, newMicro, rollOn, waitForMicro, wantOff, wantOn } from "./micro.ts";
import { CLIPS, clipName } from "./voice-clips.ts";

const dice = (seed = 7) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const free = () => true;

test("people wave from spread out places, and never where it is blocked", () => {
  const blocked = (s: number) => s > 100 && s < 200;
  const line = newMicro(500, 0, (s) => !blocked(s), dice());
  assert.ok(line.hails.length >= 5);
  for (const a of line.hails) {
    assert.ok(!blocked(a.s));
    for (const b of line.hails) {
      const gap = Math.abs(ahead(a.s, b.s, 500));
      assert.ok(gap < 2 || gap > 14, `${gap}`);
    }
  }
});

test("a rider calls out once, before the place", () => {
  const line = newMicro(500, 0, free, dice());
  const { rider } = microDoor(line, line.hails[0]!.s, dice())!;
  assert.equal(rollOn(line, rider.left - CALL_AT - 1).calls.length, 0);
  assert.equal(rollOn(line, 2).calls.length, 1);
  assert.equal(rollOn(line, 2).calls.length, 0);
  assert.equal(wantOff(line).length, 0);
  rollOn(line, CALL_AT - 10);
  assert.equal(wantOff(line).length, 1);
});

test("whoever is carried past complains once and pays half", () => {
  const line = newMicro(500, 0, free, dice());
  const { rider } = microDoor(line, line.hails[0]!.s, dice())!;
  assert.equal(rollOn(line, rider.left - OFF_PAST + 1).missed.length, 1);
  assert.equal(rollOn(line, 5).missed.length, 0);
  const move = microDoor(line, 400, dice())!;
  assert.ok(move.way === "off" && move.pay === Math.round(rider.fare / 2));
});

test("twelve seats, each taken once, and nobody gets on a full bus", () => {
  const line = newMicro(500, 0, free, dice());
  for (let i = 0; i < 40 && line.riders.length < MICRO_SEATS; i++) {
    waitForMicro(line, 9, 0, free, dice(i + 3));
    if (line.hails[0]) microDoor(line, line.hails[0].s, dice(i + 1));
  }
  assert.equal(line.riders.length, MICRO_SEATS);
  assert.equal(new Set(line.riders.map((rider) => rider.seat)).size, MICRO_SEATS);
  waitForMicro(line, 9, 0, free, dice());
  assert.equal(wantOn(line, line.hails[0]?.s ?? 0), undefined);
});

test("the next goal is the one who called, then the nearest hand in the air", () => {
  const line = newMicro(500, 0, free, dice());
  const first = microGoal(line, 0)!;
  assert.equal(first.way, "on");
  assert.equal(first.s, Math.min(...line.hails.map((hail) => hail.s)));
  const { rider } = microDoor(line, first.s, dice())!;
  rollOn(line, rider.left - 20);
  assert.equal(microGoal(line, 300)!.way, "off");
});

test("the road joins at its end", () => {
  assert.equal(ahead(5, 495, 500), 10);
  assert.equal(ahead(495, 5, 500), -10);
  assert.ok(HAIL_REACH < 16);
});

test("everything said on the microbus is recorded", () => {
  for (const { voice, text } of MICRO_SPOKEN) assert.ok(CLIPS.has(clipName(voice, text)), `${voice}: ${text}`);
});
