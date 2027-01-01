import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { trikeTrim } from "./trike-trim.ts";

test("the trim is light, stays inside the trike's size and off the road", () => {
  const mats = new Map<number, THREE.Material>();
  const paint = (color: number) => mats.get(color) ?? mats.set(color, new THREE.MeshBasicMaterial({ color })).get(color)!;
  const made = trikeTrim(paint, { side: new THREE.MeshBasicMaterial(), back: new THREE.MeshBasicMaterial() }, new THREE.MeshBasicMaterial());
  let faces = 0;
  let meshes = 0;
  const count = (group: THREE.Object3D, times: number) =>
    group.traverse((node) => {
      if (!(node instanceof THREE.Mesh)) return;
      faces += ((node.geometry.index?.count ?? node.geometry.getAttribute("position").count) / 3) * times;
      meshes += times;
    });
  count(made.body, 1);
  count(made.fork, 1);
  count(made.tread, 3);
  // The model itself has about twenty eight thousand.
  assert.ok(faces < 28_000 * 0.15, String(faces));
  assert.ok(meshes <= 12, String(meshes));
  const size = new THREE.Box3().setFromObject(made.body);
  assert.ok(size.min.x > -0.78 && size.max.x < 0.78 && size.min.z > -1.75 && size.max.z < 0.9 && size.min.y > 0.35 && size.max.y < 1.84);
  const wheel = new THREE.Box3().setFromObject(made.tread);
  assert.ok(wheel.min.y > -0.38);
});
