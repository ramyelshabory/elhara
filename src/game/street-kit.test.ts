import assert from "node:assert/strict";
import { test } from "node:test";
import { buildHaraKit, type StreetSample } from "./street-kit.ts";

function straight(count: number): StreetSample[] {
  return Array.from({ length: count }, (_, i) => ({
    x: i * 3,
    z: 0,
    tx: 1,
    tz: 0,
    rx: 0,
    rz: 1,
    yaw: 0,
  }));
}

test("hara street kit is the same every time", () => {
  const samples = straight(90);
  const first = buildHaraKit(samples, 6.6);
  const second = buildHaraKit(samples, 6.6);
  assert.equal(first.masses.length, second.masses.length);
  assert.ok(first.masses.length >= 8);
  assert.equal(first.masses[0]!.x, second.masses[0]!.x);
  assert.equal(first.awnings[3]!.tint, second.awnings[3]!.tint);
});

test("windows sit above the shop ads", () => {
  const kit = buildHaraKit(straight(90), 6.6);
  assert.ok(kit.ads.length > 0);
  assert.ok(kit.windows.length > 0);
  for (const ad of kit.ads) assert.ok(ad.y + ad.sy * 0.5 < 4.2);
  for (const window of kit.windows) assert.ok(window.y - window.sy * 0.5 > 4.2);
});

test("sidewalk props stay outside the road", () => {
  const half = 6.6;
  const kit = buildHaraKit(straight(90), half);
  for (const prop of kit.props) assert.ok(Math.abs(prop.z) > half);
});
