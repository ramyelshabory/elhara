import assert from "node:assert/strict";
import { test } from "node:test";
import { buildFacades, cellRect, ATLAS, FACE, SHOPS } from "./facade-kit.ts";
import type { StreetSample } from "./street-kit.ts";

function ring(radius: number): StreetSample[] {
  const count = Math.round((radius * Math.PI * 2) / 3);
  return Array.from({ length: count }, (_, i) => {
    const t = (i / count) * Math.PI * 2;
    return { x: Math.cos(t) * radius, z: Math.sin(t) * radius, tx: -Math.sin(t), tz: Math.cos(t), rx: Math.cos(t), rz: Math.sin(t), yaw: 0 };
  });
}

const half = 6.6;

test("the street looks the same on every load", () => {
  const a = buildFacades(ring(90), half, "hara", 8);
  const b = buildFacades(ring(90), half, "hara", 8);
  assert.deepEqual(a.walls, b.walls);
  assert.equal(a.quads.length, b.quads.length);
});

test("buildings fill both sides and never stand on the road", () => {
  const kit = buildFacades(ring(90), half, "hara", 8);
  const all = [...kit.walls, ...kit.bricks];
  assert.ok(all.length > 110, String(all.length));
  for (const wall of all) {
    const away = Math.abs(Math.hypot(wall.x, wall.z) - 90);
    assert.ok(away > half + FACE - 0.6 + wall.sz * 0.4, String(away));
  }
});

test("shop goods stay on the sidewalk", () => {
  const kit = buildFacades(ring(90), half, "hara", 8);
  for (const item of kit.boxes) assert.ok(Math.abs(Math.hypot(item.x, item.z) - 90) > half + 0.6);
});

test("every ad gets a wall", () => {
  const kit = buildFacades(ring(90), half, "hara", 8);
  assert.equal(new Set(kit.ads.map((ad) => ad.ad)).size, 8);
});

test("atlas cells stay inside the atlas", () => {
  for (let index = 0; index < SHOPS.length; index++) {
    const [x, y, w, h] = cellRect({ kind: "shop", index });
    assert.ok(x + w <= ATLAS.width && y + h <= ATLAS.height);
  }
  for (const kind of ["shutter", "ajar", "glass", "lit", "door", "screen", "rail", "stripe", "plain"] as const) {
    const [x, y, w, h] = cellRect({ kind });
    assert.ok(x >= 0 && x + w <= ATLAS.width && y + h <= ATLAS.height);
  }
});
