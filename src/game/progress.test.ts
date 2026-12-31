import { test } from "node:test";
import assert from "node:assert/strict";
import { DRIVERS, RIDES, activeDriver, checkTargetBonus, cleanName, createDefaultProfile, readProfile, shiftTargetFor } from "./profile.ts";
import { RIDE_UPGRADES, buyUpgrade, shownParts, upgradeMultipliers } from "./vehicle-upgrades.ts";
import { SPOKEN, callName, createSwerveTracker, detectSwerve, pickDialogue, swerveMood } from "./dialogue.ts";
import { WEATHERS } from "./weather.ts";
import { advanceMission, createDailyMissions, fameOf, newCareer, readCareer, rollVipChance } from "./career.ts";
import { CLIPS, clipName } from "./voice-clips.ts";

test("three young men and three young women, each with an advantage", () => {
  assert.equal(DRIVERS.filter((driver) => driver.gender === "boy").length, 3);
  assert.equal(DRIVERS.filter((driver) => driver.gender === "girl").length, 3);
  for (const driver of DRIVERS) assert.ok(driver.fuelFactor < 1 || driver.tipBonus > 1 || driver.swerveGrip > 1, driver.name);
});

test("old money goes to the tuk once, and each ride keeps its own", () => {
  const moved = readProfile(null, { wallet: 740, earned: 1300 });
  assert.deepEqual([moved.accounts.tuk.wallet, moved.accounts.tuk.earned, moved.accounts.tuk.level, moved.accounts.bus.wallet], [740, 1300, 3, 0]);
  moved.accounts.bus.wallet = 55;
  const again = readProfile(JSON.stringify(moved), { wallet: 9999, earned: 9999 });
  assert.deepEqual(again, moved);
});

test("a broken save falls back instead of crashing", () => {
  assert.deepEqual(readProfile("{oops"), createDefaultProfile());
  const bad = readProfile(JSON.stringify({ driverId: "x", customName: "  <b>  ", shiftMinutes: 99, accounts: { tuk: { wallet: -5, earned: "a", upgrades: { engine: 1e9 } } } }));
  assert.equal(activeDriver(bad).id, "d1");
  assert.equal(bad.shiftMinutes, 10);
  assert.equal(bad.accounts.tuk.wallet, 0);
  assert.equal(upgradeMultipliers("tuk", bad.accounts.tuk.upgrades).speed, 1.4);
  assert.equal(cleanName("محمد عبد الرحمن السيد").length <= 14, true);
});

test("the bonus is paid once at 70 percent", () => {
  const target = shiftTargetFor(10, "tuk", 1);
  assert.equal(checkTargetBonus(target * 0.69, target, false).triggered, false);
  const hit = checkTargetBonus(target * 0.7, target, false);
  assert.deepEqual([hit.triggered, hit.bonus], [true, Math.round(target / 4)]);
  assert.equal(checkTargetBonus(target, target, true).bonus, 0);
  for (const ride of RIDES) assert.ok(shiftTargetFor(3, ride, 1) < shiftTargetFor(15, ride, 1) && shiftTargetFor(10, ride, 2) > shiftTargetFor(10, ride, 1));
});

test("each ride has upgrades that can be bought to the end", () => {
  for (const ride of RIDES) {
    let owned: Record<string, number> = {};
    for (const item of RIDE_UPGRADES[ride]) for (let i = 0; i < item.maxLevel; i++) owned = buyUpgrade(ride, item.id, owned, 1e6)!.owned;
    assert.equal(shownParts(ride, owned).length, RIDE_UPGRADES[ride].length);
    for (const item of RIDE_UPGRADES[ride]) assert.equal(buyUpgrade(ride, item.id, owned, 1e6), null);
    assert.ok(upgradeMultipliers(ride, owned).fare > 1);
  }
  assert.equal(buyUpgrade("tuk", "engine", {}, 179), null);
  assert.equal(buyUpgrade("tuk", "engine", { engine: 1 }, 360)!.wallet, 0);
});

test("a weave is quick turns both ways, not one corner", () => {
  const run = (steer: (t: number) => number, speed = 9) => {
    const tracker = createSwerveTracker();
    let count = 0;
    for (let t = 0; t < 6; t += 1 / 60) if (detectSwerve(tracker, steer(t), speed, 1 / 60)) count += 1;
    return count;
  };
  assert.equal(run(() => 1), 0);
  assert.ok(run((t) => (Math.floor(t / 0.5) % 2 ? 1 : -1)) >= 2);
  assert.equal(run((t) => (Math.floor(t / 0.5) % 2 ? 1 : -1), 4), 0);
  assert.equal(run((t) => (Math.floor(t / 2) % 2 ? 1 : -1)), 0);
});

test("riders call the driver by name, and he answers with it", () => {
  assert.equal(callName("المعلم"), "معلم");
  assert.equal(callName("رامي"), "رامي");
  const talk = pickDialogue("fear", "رامي", 0);
  assert.match(talk.rider!.text, /يا رامي/);
  assert.match(talk.driver.text, /^رامي: .*معاك رامي/);
  assert.equal(pickDialogue("question", "رامي", 1).rider, null);
  assert.equal(swerveMood("hurry", 10), "thrill");
  assert.equal(swerveMood("calm", 99), "fear");
  for (const { voice, text } of SPOKEN) {
    assert.doesNotMatch(text, /[{}|]/);
    assert.ok(CLIPS.has(clipName(voice, text)), `${voice}: ${text}`);
  }
  // A woman at the wheel speaks as one, and a woman rider is spoken to as one.
  assert.match(pickDialogue("question", "سارة", 1, "woman", "woman").driver.said, /متقلقيش، أنا عارفة/);
  assert.match(pickDialogue("welcome", "كريم", 0, "man", "man").driver.said, /اتفضل يا باشا/);
});

test("bad weather slides more and pays more", () => {
  for (const spec of Object.values(WEATHERS)) if (spec.grip < 1) assert.ok(spec.fareBonus > 1, spec.id);
});

test("three missions a day, paid once, and new ones tomorrow", () => {
  const career = newCareer("2026-12-31");
  assert.equal(career.missions.length, 3);
  assert.equal(advanceMission(career, "drops", 4), 0);
  assert.equal(advanceMission(career, "drops"), 120);
  assert.equal(advanceMission(career, "drops"), 0);
  assert.equal(career.reputation, 25);
  assert.deepEqual(readCareer(JSON.stringify(career), "2026-12-31"), career);
  const next = readCareer(JSON.stringify(career), "2027-01-01");
  assert.equal(next.reputation, 25);
  assert.ok(next.missions.every((mission) => !mission.claimed && mission.progress === 0));
  assert.notDeepEqual(createDailyMissions("2027-01-01").map((m) => m.id), createDailyMissions("2027-01-02").map((m) => m.id));
  assert.equal(new Set(createDailyMissions("2027-01-05").map((m) => m.id)).size, 3);
  assert.equal(fameOf(0).level, 1);
  assert.equal(rollVipChance(0, 0.5), false);
  assert.equal(rollVipChance(5000, 0.44), true);
});
