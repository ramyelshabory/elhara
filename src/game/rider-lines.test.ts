import assert from "node:assert/strict";
import { test } from "node:test";
import { boardLine, driftLine, dropLine, hurryLine, pickupIsLate, rideLine, riderVoice, swerveLine, tripIsLate, tripShouldNag } from "./rider-lines.ts";

const calm = { late: false, hits: 0, horned: false, drifts: 0 };

test("a man and a woman do not share a voice", () => {
  assert.equal(riderVoice("حمادة"), "man");
  assert.equal(riderVoice("الحاج سيد"), "man");
  assert.equal(riderVoice("نورا"), "woman");
  assert.equal(riderVoice("فاطمة"), "woman");
  assert.equal(riderVoice("خضار", true), "crate");
});

test("a late pickup gets the curb complaint", () => {
  assert.equal(pickupIsLate(21, false), true);
  assert.equal(pickupIsLate(4, true), true);
  assert.equal(pickupIsLate(4, false), false);
  assert.equal(boardLine("man", true, 0), "اتأخرت ليه يا ياسطي");
  assert.equal(boardLine("woman", true, 0), "اتأخرت ليه يا ياسطي");
  assert.match(boardLine("man", false, 0), /يلا/);
});

test("an early drop thanks them in their own voice", () => {
  assert.equal(dropLine("man", calm, 0), "متشكرين يا زميلي");
  assert.equal(dropLine("woman", calm, 0), "متشكرين يا حبوب");
  assert.doesNotMatch(dropLine("woman", calm, 3), /زميلي/);
});

test("a late drop is angry, and the line follows what happened", () => {
  assert.match(dropLine("man", { ...calm, late: true }, 0), /زهقتنا يا عم/);
  assert.match(dropLine("woman", { ...calm, late: true, hits: 2 }, 0), /خبط/);
  assert.match(dropLine("man", { ...calm, late: true, horned: true }, 0), /زمارة/);
  assert.match(dropLine("woman", { ...calm, late: true, drifts: 3 }, 0), /لفات/);
  assert.match(dropLine("man", { ...calm, hits: 1 }, 0), /توكتوك/);
});

test("while the trip is late they keep saying hurry", () => {
  assert.equal(tripIsLate(40, 52), true);
  assert.equal(tripIsLate(20, 52), false);
  assert.equal(tripShouldNag(30, 52), true);
  assert.equal(tripShouldNag(10, 52), false);
  assert.match(hurryLine("man", 0), /بسرعة/);
  assert.match(hurryLine("woman", 1), /بسرعة/);
  assert.notEqual(hurryLine("man", 0), hurryLine("man", 1));
});

test("a drift or a snap turn gets its own street line", () => {
  assert.match(driftLine("man", 0), /لفة|انجراف|توكتوك/);
  assert.match(swerveLine("woman", 0), /يمين|لف/);
  assert.match(driftLine("crate", 1), /بضاعة|كراتين|انجراف/);
});

test("each jolt has its own line, and a hurried rider cheers the nitro", () => {
  assert.match(rideLine("man", "nitro", false, 0)!, /هنطير/);
  assert.match(rideLine("woman", "nitro", true, 0)!, /دوس/);
  assert.match(rideLine("man", "brake", false, 1)!, /حاسب/);
  assert.match(rideLine("man", "hit", false, 0)!, /ضهري/);
  assert.match(rideLine("woman", "smooth", false, 0)!, /معلمين/);
  assert.equal(rideLine("crate", "hit", false, 0), null);
});

test("nobody names a vehicle they are not in", () => {
  const names = { tuk: /توكتوك/, car: /تاكسي/, suv: /الجيب/, scooter: /اسكوتر/, bus: /أتوبيس/, micro: /ميكروباص/ };
  const parts = { scooter: /الكبوت|القزاز|العربية دي/, tuk: /الكبوت/ } as Record<string, RegExp>;
  for (const ride of Object.keys(names) as Array<keyof typeof names>) {
    const said = new Set<string>();
    for (let salt = 0; salt < 60; salt++) for (const voice of ["man", "woman"] as const) {
      for (const event of ["nitro", "brake", "turn", "hit", "smooth"] as const) said.add(rideLine(voice, event, false, salt, ride)!);
      for (const late of [true, false]) said.add(dropLine(voice, { late, hits: 1, horned: false, drifts: 0 }, salt, ride));
    }
    const all = [...said].join("\n");
    assert.match(all, names[ride], ride);
    for (const [other, name] of Object.entries(names)) if (other !== ride) assert.doesNotMatch(all, name, `${ride} / ${other}`);
    if (parts[ride]) assert.doesNotMatch(all, parts[ride]!, ride);
  }
});
