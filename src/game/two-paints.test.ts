import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { splitAtZ } from "./two-paints.ts";

test("every face is kept and goes to one paint", () => {
  const box = new THREE.BoxGeometry(1, 1, 4, 1, 1, 8);
  const made = splitAtZ(box, -0.1);
  assert.equal(made.index!.count, box.index!.count);
  const [back, front] = made.groups;
  assert.ok(back!.count > 0 && front!.count > 0);
  assert.equal(back!.count + front!.count, box.index!.count);
  const middle = (i: number) => [0, 1, 2].reduce((sum, k) => sum + made.getAttribute("position").getZ(made.index!.getX(i + k)), 0) / 3;
  for (let i = 0; i < made.index!.count; i += 3) assert.equal(middle(i) < -0.1, i < back!.count);
  assert.equal(box.groups.length, 6);
});
