import assert from "node:assert/strict";
import { test } from "node:test";
import { GARAGES } from "./fleet.ts";
import { LIFE } from "./life.ts";
import { RANKS, RANK_SPOKEN, climbed, missingText, rankName, rankOf, readSeen, type Standing } from "./rank.ts";
import { CLIPS, clipName } from "./voice-clips.ts";

test("every rank asks for more than the one before, and all of it can be reached", () => {
  assert.equal(RANKS.length, 6);
  for (let i = 1; i < RANKS.length; i++) {
    const [low, high] = [RANKS[i - 1]!, RANKS[i]!];
    assert.ok(high.life > low.life && high.fame > low.fame && high.garage >= low.garage && high.fare > low.fare && high.vip >= low.vip);
  }
  const top = RANKS[5]!;
  for (const steps of Object.values(LIFE)) assert.ok(top.life < steps.length);
  assert.ok(top.garage < GARAGES.length);
  assert.ok(top.fare <= 0.08);
});

test("all the conditions count together, and nothing a driver gains takes a rank away", () => {
  assert.equal(rankOf({ lifeStep: 0, reputation: 0, garage: 0 }).level, 1);
  assert.equal(rankOf({ lifeStep: 11, reputation: 99, garage: 3 }).level, 1);
  assert.equal(rankOf({ lifeStep: 2, reputation: 100, garage: 0 }).level, 2);
  assert.equal(rankOf({ lifeStep: 7, reputation: 900, garage: 0 }).rank.id, "boss");
  assert.equal(rankOf({ lifeStep: 11, reputation: 2000, garage: 3 }).next, null);
  for (let lifeStep = 0; lifeStep < 12; lifeStep++)
    for (const reputation of [0, 100, 300, 550, 950, 2000])
      for (let garage = 0; garage < 4; garage++) {
        const here = rankOf({ lifeStep, reputation, garage }).level;
        for (const more of [{ lifeStep: lifeStep + 1, reputation, garage }, { lifeStep, reputation: reputation + 100, garage }, { lifeStep, reputation, garage: garage + 1 }]) assert.ok(rankOf(more).level >= here);
      }
});

test("what is missing is said in plain words", () => {
  const near = rankOf({ lifeStep: 7, reputation: 510, garage: 0 });
  assert.equal(missingText(near.missing!), "٤٠ شهرة وجراج المعلم");
  assert.equal(missingText(rankOf({ lifeStep: 1, reputation: 160, garage: 0 }).missing!), "خطوة في رحلة كفاح");
  assert.equal(missingText(rankOf({ lifeStep: 2, reputation: 220, garage: 0 }).missing!), "خطوتين في رحلة كفاح و٨٠ شهرة");
  assert.equal(rankName(RANKS[2]!, true), "معلمة");
  assert.equal(rankName(RANKS[1]!, true), "أسطى");
});

test("each climb is celebrated once for each driver", () => {
  const seen = readSeen('{"d1":3,"d2":"x","d3":99}');
  assert.deepEqual(seen, { d1: 3 });
  assert.ok(!climbed(seen, "d1", 3) && climbed(seen, "d1", 4));
  assert.ok(!climbed(seen, "d2", 1) && climbed(seen, "d2", 2));
  assert.deepEqual(readSeen("nonsense"), {});
});

test("what people say to each rank is recorded", () => {
  for (const { voice, text } of RANK_SPOKEN) assert.ok(CLIPS.has(clipName(voice, text)), text);
});

/** Somebody ordinary: ten minutes, a dozen customers, and everything he earns goes where the next rank needs it. */
function hoursToEach() {
  const at: Standing = { lifeStep: 0, reputation: 0, garage: 0 };
  const steps = LIFE.d1!;
  let money = 0;
  let drops = 0;
  let tuks = 0;
  const hours: number[] = [0];
  for (let shift = 1; shift <= 400 && hours.length < 6; shift++) {
    drops += 12;
    money += 2200 + tuks * 300;
    // Two days of every three end with the three missions done, and there are three shifts in a day.
    at.reputation += 12 + 5 + (shift % 3 === 1 ? 50 : 0);
    for (let more = true; more; ) {
      more = false;
      const step = steps[at.lifeStep + 1];
      const { next } = rankOf(at);
      if (!next) break;
      if (step && at.lifeStep < next.life && money >= step.price && drops >= step.drops) {
        money -= step.price;
        at.lifeStep += 1;
        more = true;
      } else if (at.garage < next.garage && money >= GARAGES[at.garage + 1]!.price + 2500) {
        money -= GARAGES[at.garage + 1]!.price + 2500;
        at.garage += 1;
        tuks += 1;
        more = true;
      }
    }
    while (rankOf(at).level > hours.length) hours.push(shift / 6);
  }
  return hours;
}

test("the second rank comes in the first half hour or so, and the last one is a long way off", () => {
  const hours = hoursToEach();
  assert.equal(hours.length, 6);
  assert.ok(hours[1]! <= 0.7, `${hours}`);
  assert.ok(hours[2]! >= 0.8 && hours[2]! <= 2.2, `${hours}`);
  assert.ok(hours[5]! > 6 && hours[5]! < 20, `${hours}`);
  if (process.env.SHOW) console.log(hours.map((h) => h.toFixed(1)).join(" "));
});
