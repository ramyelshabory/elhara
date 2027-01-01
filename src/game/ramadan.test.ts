import assert from "node:assert/strict";
import { test } from "node:test";
import { advanceHour, isRush } from "./day-night.ts";
import { IFTAR_HOUR, RAMADAN_DAY_SECONDS, RAMADAN_SPOKEN, cannonFires, isFasting, isHurry, isQuiet, nextPrize, ramadanOn, readLanterns, seasonOf, secondsToIftar, tablesOpen, takeLantern } from "./ramadan.ts";
import { CLIPS, clipName } from "./voice-clips.ts";

const on = (day: string) => new Date(`${day}T12:00:00Z`);

test("the season finds itself every year, and the player can overrule it", () => {
  assert.equal(seasonOf(on("2027-01-01")), 0);
  assert.equal(seasonOf(on("2027-02-20")), 1448);
  assert.equal(seasonOf(on("2027-02-06")), 1448);
  assert.equal(seasonOf(on("2027-03-20")), 0);
  assert.equal(seasonOf(on("2028-02-10")), 1449);
  assert.ok(ramadanOn("on", on("2027-07-01")));
  assert.ok(!ramadanOn("off", on("2027-02-20")));
  assert.ok(ramadanOn("auto", on("2027-02-20")));
});

test("the cannon fires once a day, when the rush ends and the tables open", () => {
  let hour = 10;
  let shots = 0;
  for (let t = 0; t < RAMADAN_DAY_SECONDS * 60; t++) {
    const next = advanceHour(hour, 1 / 60, RAMADAN_DAY_SECONDS);
    if (cannonFires(hour, next)) shots++;
    hour = next;
  }
  assert.equal(shots, 1);
  assert.ok(isHurry(17.9) && isRush(17.9) && isFasting(17.9) && !tablesOpen(17.9));
  assert.ok(!isHurry(18) && !isRush(18) && !isFasting(18) && tablesOpen(18) && isQuiet(18));
  assert.equal(secondsToIftar(IFTAR_HOUR), 0);
  assert.equal(secondsToIftar(14), 40);
});

test("lanterns add up, pay their prizes once, and start over with a new season", () => {
  let state = readLanterns(null, 1448);
  let cash = 0;
  for (let i = 0; i < 300; i++) {
    const got = takeLantern(state);
    state = got.state;
    cash += got.cash;
  }
  assert.equal(cash, 300 * 5 + 100 + 250 + 600 + 1500);
  assert.equal(nextPrize(state.count), null);
  assert.equal(nextPrize(10)!.at, 50);
  assert.equal(readLanterns(JSON.stringify(state), 1448).count, 300);
  assert.equal(readLanterns(JSON.stringify(state), 1449).count, 0);
  assert.equal(readLanterns("{broken", 1448).count, 0);
});

test("every Ramadan line is recorded", () => {
  for (const { voice, text } of RAMADAN_SPOKEN) assert.ok(CLIPS.has(clipName(voice, text)), `${voice}: ${text}`);
});
