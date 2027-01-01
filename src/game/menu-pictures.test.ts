import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { AROUND } from "./places.ts";
import { portrait } from "./portraits.ts";
import { DRIVERS, RIDES } from "./profile.ts";

const has = (name: string) => existsSync(new URL(`../../public/menu/${name}.webp`, import.meta.url));

test("every vehicle and every road has its picture on the start screen", () => {
  for (const ride of RIDES) assert.ok(has(`ride-${ride}`), ride);
  for (const road of Object.keys(AROUND)) assert.ok(has(`road-${road}`), road);
});

test("each driver has a face of their own", () => {
  assert.equal(new Set(DRIVERS.map(portrait)).size, DRIVERS.length);
});
