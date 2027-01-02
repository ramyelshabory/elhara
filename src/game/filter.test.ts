import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { FILTERS, FILTER_KEY, readFilter } from "./filter.ts";
import { CHOICE_KEYS } from "./look.ts";

test("a filter that is not there any more gives the plain picture", () => {
  assert.equal(readFilter(null), "off");
  assert.equal(readFilter("sepia"), "off");
  assert.equal(readFilter("gold"), "gold");
  assert.ok((CHOICE_KEYS as readonly string[]).includes(FILTER_KEY));
});
test("every filter but the plain one is drawn", () => {
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  for (const { id } of FILTERS) if (id !== "off") assert.ok(css.includes(`[data-filter="${id}"]`), id);
});
