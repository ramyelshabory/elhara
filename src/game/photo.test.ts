import assert from "node:assert/strict";
import { test } from "node:test";
import { ANGLES, SHOT, frameOn, screenFov, standIn, standOff, type Size } from "./photo.ts";

const SIZES: Record<string, Size> = { tuk: { wide: 1.3, tall: 1.9, long: 2.7 }, bus: { wide: 2.1, tall: 2.7, long: 7 }, bicycle: { wide: 0.6, tall: 1.6, long: 1.8 } };

test("the whole vehicle is in the picture from every side", () => {
  for (const [name, size] of Object.entries(SIZES))
    for (let turn = 0; turn < 7; turn += 0.2) {
      const far = standOff(size, turn, 40);
      const view = Math.tan((20 * Math.PI) / 180) * (SHOT.w / SHOT.h);
      // Every corner, as the camera sees it.
      for (const x of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) {
        const side = x * size.wide * Math.cos(turn) + z * size.long * Math.sin(turn);
        const deep = far - Math.abs(x * size.wide * Math.sin(turn) - z * size.long * Math.cos(turn));
        assert.ok(Math.abs(side) / deep <= view + 1e-6, `${name} ${turn.toFixed(1)}`);
      }
    }
});

test("the camera never steps back into a shop", () => {
  for (const size of Object.values(SIZES))
    for (let turn = 0; turn < 7; turn += 0.2) {
      const { far, fov } = standIn(size, turn, 34, 1, 5.7);
      assert.ok(far * Math.abs(Math.sin(turn)) <= 5.7 + 1e-9 && fov >= 34 && fov <= 86, String(turn));
    }
  assert.equal(standIn(SIZES.tuk!, 0, 40, 1, 5).fov, 40);
});

test("the frame is inside every screen and leaves room for the keys", () => {
  for (const [w, h] of [[780, 360], [915, 412], [640, 360], [390, 780], [360, 640], [1280, 720]] as const) {
    const frame = frameOn(w, h);
    assert.ok(frame.x >= 0 && frame.y >= 0 && frame.x + frame.w <= w && frame.y + frame.h <= h, `${w}x${h}`);
    assert.ok(Math.abs(frame.w / frame.h - SHOT.w / SHOT.h) < 1e-6);
    assert.ok(h > w ? h - frame.y - frame.h > 150 : w - frame.x - frame.w > 220, `${w}x${h}`);
  }
});

test("the screen shows in the frame what the picture will hold", () => {
  assert.ok(Math.abs(screenFov(40, 400, 400) - 40) < 1e-9);
  const wide = (screenFov(40, 800, 400) * Math.PI) / 360;
  assert.ok(Math.abs(Math.tan(wide) / 2 - Math.tan((20 * Math.PI) / 180)) < 1e-9);
  assert.equal(new Set(ANGLES.map((item) => item.id)).size, 3);
});
