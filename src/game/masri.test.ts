import assert from "node:assert/strict";
import { test } from "node:test";
import { LINE_BOOK } from "./rider-lines.ts";
import { chooseVoice, masri } from "./masri.ts";

const bare = (text: string) => text.replace(/[\u064B-\u0652]/g, "");

test("letters are said the Cairo way", () => {
  assert.equal(bare(masri("قلبي وقع")), "ألبي وأع");
  assert.equal(bare(masri("دقيقة")), "دئيئه");
  assert.equal(bare(masri("كتير")), "كتير");
  assert.equal(bare(masri("انتظار")), "انتزار");
});

test("no word is left open for a formal ending", () => {
  for (const card of LINE_BOOK) {
    for (const line of card.lines) {
      for (const word of masri(line).split(/[^\u0621-\u0652]+/).filter(Boolean)) {
        assert.match(word, /(?:[اويه]|\u0652|\u064E|ن)$/, `${line} -> ${word}`);
        assert.doesNotMatch(word, /[\u064B-\u064D]/, line);
      }
    }
  }
});

test("lines on screen carry no vowel marks", () => {
  for (const card of LINE_BOOK) for (const line of card.lines) assert.doesNotMatch(line, /[\u064B-\u0650\u0652]/, line);
});

test("your hand is eedak", () => {
  assert.equal(masri("إيدك"), "إيدَكْ");
});

test("an Egyptian voice wins, and a foreign one never reads Arabic", () => {
  const saudi = { name: "Naayf", lang: "ar-SA" };
  const salma = { name: "Microsoft Salma Online", lang: "ar-EG" };
  const shakir = { name: "Microsoft Shakir Online", lang: "ar-EG" };
  const english = { name: "Google US English Female", lang: "en-US" };
  assert.equal(chooseVoice([english, saudi, shakir, salma], true), salma);
  assert.equal(chooseVoice([english, saudi, salma, shakir], false), shakir);
  assert.equal(chooseVoice([english, saudi], true), saudi);
  assert.equal(chooseVoice([english], false), null);
});
