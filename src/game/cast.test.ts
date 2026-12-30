import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { Cast, chooseCast, type Want } from "./cast.ts";
import { CharacterAnimator } from "./character-animator.ts";

function file() {
  const scene = new THREE.Group();
  const bone = new THREE.Bone();
  bone.name = "Hips";
  scene.add(bone);
  const clip = (name: string, to: number, time = 1) => new THREE.AnimationClip(name, time, [new THREE.NumberKeyframeTrack("Hips.position[y]", [0, time], [to, to])]);
  return { scene, animations: [clip("idle", 0), clip("wave", 1), clip("sit", 2), clip("react", 3, 0.5), clip("walk", 4)] };
}

test("the closest people win and nobody flickers at the edge", () => {
  const wants = [{ key: "a", rank: 5 }, { key: "b", rank: 6 }, { key: "c", rank: 9 }];
  assert.deepEqual(chooseCast(wants, new Set(), 1).map((w) => w.key), ["a"]);
  assert.deepEqual(chooseCast(wants, new Set(["b"]), 1).map((w) => w.key), ["b"]);
  assert.equal(chooseCast(wants, new Set(), 0).length, 0);
});

test("a clip fades into the next one without a jump", () => {
  const actor = new CharacterAnimator(file());
  const hips = actor.mesh.getObjectByName("Hips")!;
  actor.play("wave", 0);
  actor.update(0.05);
  let last = hips.position.y;
  assert.ok(Math.abs(last - 1) < 1e-6);
  actor.play("sit", 0.25);
  for (let i = 0; i < 20; i++) {
    actor.update(1 / 60);
    assert.ok(Math.abs(hips.position.y - last) < 0.12, "no jump");
    last = hips.position.y;
  }
  assert.ok(Math.abs(last - 2) < 1e-6);
});

test("a reaction plays once and goes back to sitting", () => {
  const actor = new CharacterAnimator(file());
  actor.play("sit", 0);
  let done = 0;
  actor.play("react", 0.25, true, () => {
    done++;
    actor.play("sit");
  });
  for (let i = 0; i < 90; i++) actor.update(1 / 60);
  assert.equal(done, 1);
  assert.equal(actor.playing, "sit");
});

test("the pool never grows past its room and copies do not share bones", () => {
  const scene = new THREE.Group();
  const cast = new Cast(scene, new Map([["man1", file()], ["woman1", file()]]));
  const want = (key: string, rank: number, kind: "man1" | "woman1" = "man1"): Want => ({ key, kind, x: rank, y: 0, z: 0, yaw: 0, clip: "idle", color: 0xffffff, size: 1, rank });
  cast.update([want("a", 1), want("b", 2), want("c", 3)], 2, 0.016);
  assert.deepEqual([...cast.shown], ["a", "b"]);
  assert.equal(scene.children.length, 2);
  assert.notEqual(scene.children[0]!.getObjectByName("Hips"), scene.children[1]!.getObjectByName("Hips"));
  cast.update([want("d", 1, "woman1"), want("e", 2, "woman1")], 2, 0.016);
  assert.deepEqual([...cast.shown].sort(), ["d", "e"]);
  assert.equal(scene.children.length, 2);
  cast.dispose();
  assert.equal(scene.children.length, 0);
});
