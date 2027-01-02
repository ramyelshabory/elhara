import { test } from "node:test";
import assert from "node:assert/strict";
import { CatmullRomCurve3, Vector3 } from "three";
import { ATLAS, FACE, SHOP_SETS, cellRect, buildFacades } from "./facade-kit.ts";
import { CAIRO_TRACKS, planStreet, type Spot } from "./streets.ts";
import { layStops } from "./bus.ts";

/** The same path the game drives: smooth, closed, a point every three meters. */
function course(knots: Array<{ x: number; z: number }>) {
  const curve = new CatmullRomCurve3(knots.slice(0, -1).map((p) => new Vector3(p.x, 0, p.z)), true);
  const length = curve.getLength();
  const count = Math.round(length / 3);
  const samples = Array.from({ length: count }, (_, i) => {
    const p = curve.getPointAt(i / count);
    const t = curve.getTangentAt(i / count);
    return { x: p.x, z: p.z, s: (i / count) * length, tx: t.x, tz: t.z, rx: -t.z, rz: t.x, yaw: Math.atan2(-t.x, -t.z) };
  });
  const at = (s: number): Spot => samples[Math.round((((s % length) + length) % length) / (length / count)) % count]!;
  return { length, samples, at };
}

for (const track of CAIRO_TRACKS) {
  const { length, samples, at } = course(track.knots);
  const plan = planStreet(track.theme, track.half, length, at);
  const clear = (x: number, z: number) => Math.min(...samples.map((p) => Math.hypot(p.x - x, p.z - z)));

  test(`${track.name}: closed loop that never meets itself`, () => {
    assert.deepEqual(track.knots[0], track.knots.at(-1));
    assert.ok(track.id === "ring" ? Math.abs(length - 4000) < 40 : length > 450 && length < (track.id === "desert" ? 2990 : 1600), `${length}`);
    for (let i = 0; i < samples.length; i++) for (let j = i + 1; j < samples.length; j++) {
      const along = Math.min((j - i) * 3, length - (j - i) * 3);
      if (along > 90) assert.ok(Math.hypot(samples[i]!.x - samples[j]!.x, samples[i]!.z - samples[j]!.z) > track.half * 2 + FACE * 2 + 4, `${i} ${j}`);
    }
  });

  test(`${track.name}: nothing low stands on the road`, () => {
    for (const box of [...plan.boxes, ...plan.rounds]) {
      // High above the road, or paint on it.
      if (box.y - box.sy / 2 > 4.6 || box.y + box.sy / 2 < 0.13) continue;
      assert.ok(clear(box.x, box.z) > track.half - 0.1, `box at ${box.x.toFixed(1)} ${box.z.toFixed(1)}`);
    }
    for (const tree of plan.trees) assert.ok(clear(tree.x, tree.z) > track.half, "tree");
    for (const ride of plan.parked) assert.ok(clear(ride.x, ride.z) > track.half + 0.5, "parked");
    for (const board of plan.boards) assert.ok(clear(board.x, board.z) > track.half || board.y - board.h / 2 > 4.6, board.lines[0]);
  });

  test(`${track.name}: buildings stay off the road and off everything beside it`, () => {
    const kit = buildFacades(samples, track.half, track.theme, 5, false, plan);
    assert.ok(kit.boxes.length > ({ country: 120, ezba: 60, desert: 20, airport: -1 }[track.id] ?? 500));
    for (const wall of kit.walls) assert.ok(clear(wall.x, wall.z) - Math.min(wall.sx, wall.sz) / 2 > track.half + 1, `wall ${clear(wall.x, wall.z)} ${wall.sx} ${wall.sz}`);
    for (const quad of [...kit.quads, ...kit.glass.map((g) => ({ ...g, cell: null }))]) for (const [x, y, z] of quad.corners) {
      assert.ok(Number.isFinite(x + y + z));
      if (y < 4.2) assert.ok(clear(x, z) > track.half, `quad over the road ${quad.cell?.kind} ${y} ${clear(x, z)}`);
    }
    for (const quad of kit.quads) {
      const [x, y, w, h] = cellRect(quad.cell);
      assert.ok(x >= 0 && y >= 0 && x + w <= ATLAS.width && y + h <= ATLAS.height);
    }
  });

  test(`${track.name}: eight shop signs, a bus line, and the same street every time`, () => {
    assert.equal(new Set(SHOP_SETS[track.theme]).size, 8);
    assert.ok(layStops(length, () => false).length >= 4);
    assert.deepEqual(planStreet(track.theme, track.half, length, at), plan);
  });
}

test("the track runs by the canal for a thousand meters to the Nile, and five hundred back", () => {
  const track = CAIRO_TRACKS.find((item) => item.id === "ezba")!;
  const { length, at } = course(track.knots);
  const plan = planStreet("ezba", track.half, length, at);
  const [country, nile] = plan.openings;
  assert.equal(country!.right, "country");
  assert.equal(nile!.right, "nile");
  assert.ok(Math.abs(nile!.s - country!.s - 1000) < 45, String(nile!.s - country!.s));
  assert.ok(Math.abs(length - nile!.s + country!.s - 500) < 45, String(length - nile!.s + country!.s));
});
