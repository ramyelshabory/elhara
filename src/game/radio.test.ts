import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { JOKES, RADIO_LINES, RADIO_MODES, SONGS, makeProgramme, nextMode, radioClip, shuffleQueue, spokenForm } from "./radio.ts";

const file = (name: string) => existsSync(new URL(`../../public/radio/${name}.mp3`, import.meta.url));

test("the button goes round the presenter, the songs, and off", () => {
  assert.deepEqual([nextMode("host"), nextMode("songs"), nextMode("off")], ["songs", "off", "host"]);
  assert.equal(RADIO_MODES.length, 3);
});

test("no joke comes back before all the hundred were heard", () => {
  assert.equal(new Set(JOKES).size, 100);
  const queue = shuffleQueue(JOKES.length);
  for (let round = 0; round < 3; round++) assert.equal(new Set(Array.from({ length: 100 }, () => queue.draw())).size, 100);
});

test("the round goes on after the game is closed and opened", () => {
  const first = shuffleQueue(100);
  const heard = Array.from({ length: 37 }, () => first.draw());
  const second = shuffleQueue(100, first.left());
  for (let i = 0; i < 63; i++) heard.push(second.draw());
  assert.equal(new Set(heard).size, 100);
  assert.equal(shuffleQueue(3, [9, -1, 1.5, 1, 1]).left().length, 1);
});

test("he says hello, then the traffic of this road, and each joke is introduced", () => {
  const show = makeProgramme();
  assert.match(show.next({ road: "hara", hour: 9 })[0]!, /صباح|يوم جديد/);
  assert.match(show.next({ road: "hara", hour: 9 })[0]!, /نشرة المرور/);
  assert.equal(show.next({ road: "hara", hour: 9 }).length, 2);
  assert.match(show.next({ road: "haram", hour: 9 })[0]!, /شارع الهرم/);
  assert.match(makeProgramme().next({ road: "country", hour: 22 })[0]!, /الطريق الزراعي/);
});

test("every line and song is recorded, and no number is left for the voice to guess", () => {
  for (const line of RADIO_LINES) {
    assert.ok(file(radioClip(line)), line);
    assert.doesNotMatch(spokenForm(line), /[0-9٠-٩٪«»]/, line);
  }
  for (const song of SONGS) assert.ok(file(song), song);
  assert.equal(new Set(RADIO_LINES.map(radioClip)).size, RADIO_LINES.length);
});
