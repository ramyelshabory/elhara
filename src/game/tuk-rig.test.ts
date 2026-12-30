import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { TUK_PARTS, benchPlace, bindTuk, bodyPitch } from "./tuk-rig.ts";

function fake(front: number, skip = "") {
  const model = new THREE.Group();
  for (const name of TUK_PARTS) {
    if (name === skip) continue;
    const node = new THREE.Object3D();
    node.name = name;
    if (name === "Wheel_Front") node.position.set(0, 0.23, front);
    if (name.startsWith("Wheel_Back")) node.position.set(name.endsWith("L") ? 0.5 : -0.5, 0.23, -front);
    model.add(node);
  }
  return model;
}

test("a complete file is bound, whichever way it faces", () => {
  const plus = bindTuk(fake(1)).rig!;
  assert.equal(plus.facesPlusZ, true);
  assert.equal(plus.wheels.length, 3);
  assert.ok(Math.abs(plus.wheelRadius - 0.23) < 1e-9);
  assert.equal(plus.seat.name, "Seat_Passenger_Anchor");
  const minus = bindTuk(fake(-1)).rig!;
  assert.equal(minus.facesPlusZ, false);
  assert.ok(minus.driverSeat.position.z < 0);
  assert.ok(Math.abs(minus.seat.rotation.y - Math.PI) < 1e-9);
});

test("a missing part is named instead of crashing", () => {
  const { rig, missing } = bindTuk(fake(1, "Handlebar"));
  assert.equal(rig, null);
  assert.deepEqual(missing, ["Handlebar"]);
});

test("riders share the bench and the body dips under braking", () => {
  assert.equal(benchPlace(0, 1), 0);
  assert.ok(Math.abs(benchPlace(0, 3) + benchPlace(2, 3)) < 1e-9);
  assert.ok(bodyPitch(-15) > 0 && bodyPitch(-500) <= 0.055 && bodyPitch(10) < 0);
});
