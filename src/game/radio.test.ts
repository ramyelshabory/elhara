import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { FACTS, FACTS_SAID, FACT_INTROS } from "./radio-facts.ts";
import { RIDDLES } from "./radio-laughs.ts";
import { JOKES, NEW_FROM, RADIO_LINES, RADIO_MODES, SONGS, THINK, firstRound, makeProgramme, nextMode, radioClip, shuffleQueue, spokenForm } from "./radio.ts";

const file = (name: string) => existsSync(new URL(`../../public/radio/${name}.mp3`, import.meta.url));

test("the button goes round the presenter, the songs, and off", () => {
  assert.deepEqual([nextMode("host"), nextMode("songs"), nextMode("off")], ["songs", "off", "host"]);
  assert.equal(RADIO_MODES.length, 3);
});

test("no joke or riddle comes back before all of them were heard", () => {
  assert.equal(JOKES.length, 188);
  assert.equal(new Set(JOKES).size, JOKES.length);
  assert.equal(RIDDLES.length, 98);
  const queue = shuffleQueue(JOKES.length);
  for (let round = 0; round < 3; round++) assert.equal(new Set(JOKES.map(() => queue.draw())).size, JOKES.length);
});

test("the round goes on after the game is closed and opened", () => {
  const first = shuffleQueue(100);
  const heard = Array.from({ length: 37 }, () => first.draw());
  const second = shuffleQueue(100, first.left());
  for (let i = 0; i < 63; i++) heard.push(second.draw());
  assert.equal(new Set(heard).size, 100);
  assert.equal(shuffleQueue(3, [9, -1, 1.5, 1, 1]).left().length, 1);
});

test("the first round starts with the new jokes, and holds everything", () => {
  const { jokes, riddles } = firstRound();
  assert.equal(new Set(jokes).size, JOKES.length);
  assert.equal(new Set(riddles).size, RIDDLES.length);
  assert.ok(jokes.slice(-88).every((n) => n >= NEW_FROM));
});

test("he says hello, then the traffic of this road, and jokes and riddles take turns", () => {
  const show = makeProgramme();
  const day = { road: "hara", hour: 9 };
  assert.match(show.next(day)[0]!.text, /صباح|يوم جديد/);
  assert.match(show.next(day)[0]!.text, /نشرة المرور/);
  assert.equal(show.next(day).length, 2);
  const [, question, answer] = show.next(day);
  assert.equal(question!.think, THINK);
  assert.match(question!.text, /؟$/);
  assert.equal(answer!.label, "الإجابة");
  assert.match(show.next({ road: "haram", hour: 9 })[0]!.text, /شارع الهرم/);
  assert.match(makeProgramme().next({ road: "country", hour: 22 })[0]!.text, /الطريق الزراعي/);
  assert.ok(RADIO_LINES.some((line) => line.includes("إذاعة اليوم لايف")) && !RADIO_LINES.some((line) => line.includes("إذاعة الحارة")));
});

test("a joke, a riddle and a fact take turns, and no fact comes back before all of them", () => {
  assert.equal(FACTS.length, 100);
  for (const text of FACTS_SAID.keys()) assert.ok(FACTS.includes(text), text);
  const show = makeProgramme();
  const kinds: string[] = [];
  const heard: string[] = [];
  while (heard.length < FACTS.length) {
    const said = show.next({ road: "hara", hour: 9 });
    if (said.length === 3) kinds.push("riddle");
    else if (said[1]?.label === "معلومة") {
      assert.ok(FACT_INTROS.includes(said[0]!.text));
      kinds.push("fact");
      heard.push(said[1].text);
    } else if (said.length === 2) kinds.push("joke");
  }
  assert.equal(new Set(heard).size, FACTS.length);
  assert.ok(kinds.every((kind, i) => kind === ["joke", "riddle", "fact"][i % 3]));
  // A player from before the facts has jokes and riddles kept, and no facts.
  assert.equal(makeProgramme({ jokes: [1], riddles: [1] }).left().facts!.length, 0);
});

test("every line and song is recorded, and no number is left for the voice to guess", () => {
  for (const line of RADIO_LINES) {
    assert.ok(file(radioClip(line)), line);
    assert.doesNotMatch(spokenForm(line), /[0-9٠-٩٪«»]/, line);
  }
  for (const song of SONGS) assert.ok(file(song), song);
  assert.equal(new Set(RADIO_LINES.map(radioClip)).size, RADIO_LINES.length);
});
