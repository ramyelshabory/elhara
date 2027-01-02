import assert from "node:assert/strict";
import { test } from "node:test";
import { SWING, cineShot, highShot, openSide } from "./camera-rig.ts";
import { CAMERAS, CAMERA_NAMES } from "./dashboard.ts";

test("every camera has a name of its own, and the usual one comes first", () => {
  assert.equal(CAMERAS[0], "chase");
  assert.ok(CAMERAS.includes("high") && CAMERAS.includes("cine"));
  assert.equal(new Set(CAMERAS.map((name) => CAMERA_NAMES[name])).size, CAMERAS.length);
});

test("from above the camera is nearer than the usual one, and looks down the road", () => {
  for (const size of [1, 1.3, 1.8]) for (const speed of [0, 8, 16]) {
    const shot = highShot(size, false, speed);
    assert.ok(shot.up > 3 && shot.back < 4.7 * size && shot.ahead > 5);
    // The horizon stays inside the picture.
    const down = (Math.atan2(shot.up - shot.low, shot.back + shot.ahead) * 180) / Math.PI;
    assert.ok(down < shot.view / 2, `${down} ${shot.view}`);
  }
});

test("the cinema camera stays low, over the road, and on the open side", () => {
  for (let t = 0; t < SWING; t += 0.5) for (const side of [-1, 1]) {
    const shot = cineShot(1, false, side, t);
    assert.ok(shot.up > 0.9 && shot.up < 1.7 && Math.sign(shot.side) === side && Math.abs(shot.side) < 2.2);
  }
  assert.equal(openSide(4, 1), -1);
  assert.equal(openSide(-4, -1), 1);
  assert.equal(openSide(0.5, 1), 1);
});
