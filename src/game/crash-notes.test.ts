import assert from "node:assert/strict";
import test from "node:test";
import { addNote, readNotes, reportText, type Note } from "./crash-notes.ts";

const day = new Date("2027-01-01T10:20:30Z");

test("the same error is counted, not repeated", () => {
  let notes: Note[] = [];
  for (let i = 0; i < 3; i++) notes = addNote(notes, { what: "boom", where: "game.js:1", doing: "race" }, day);
  assert.equal(notes.length, 1);
  assert.equal(notes[0]!.times, 3);
});

test("only the last ten are kept, newest first", () => {
  let notes: Note[] = [];
  for (let i = 0; i < 14; i++) notes = addNote(notes, { what: `e${i}`, doing: "menu" }, day);
  assert.equal(notes.length, 10);
  assert.equal(notes[0]!.what, "e13");
});

test("web addresses are taken out of a report", () => {
  const [note] = addNote([], { what: "x", where: "at f (https://example.com/a/b/game.js:4:2)", doing: "race" }, day);
  assert.equal(note!.where, "at f (game.js:4:2)");
});

test("a damaged save gives an empty list", () => {
  assert.deepEqual(readNotes("{nope"), []);
  assert.deepEqual(readNotes('{"a":1}'), []);
  assert.deepEqual(readNotes(null), []);
});

test("what is saved comes back the same, and the report shows it", () => {
  const notes = addNote([], { what: "boom", where: "game.js:1", doing: "race" }, day);
  assert.deepEqual(readNotes(JSON.stringify(notes)), notes);
  const text = reportText(notes, { version: "27", screen: "780x360" });
  assert.match(text, /version: 27/);
  assert.match(text, /2027-01-01 10:20 UTC ×1 \[race\]/);
});
