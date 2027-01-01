import assert from "node:assert/strict";
import { test } from "node:test";
import { DEEP, EXITS, JOINTS, MOUTH, ROAD_NAMES, inMouth, isLinked, nearJunction, nearOpening, openingTo, placeJunction, route, wayOut, type LinkedRoad } from "./junction.ts";

const ROADS = Object.keys(JOINTS) as LinkedRoad[];

test("every opening leads somewhere that leads back", () => {
  for (const road of ROADS)
    for (const joint of JOINTS[road]) {
      assert.ok(joint.left || joint.right);
      for (const to of [joint.left, joint.right]) {
        if (!to) continue;
        assert.notEqual(to, road);
        assert.ok(JOINTS[to].some((back) => back.left === road || back.right === road), `${road} ${to}`);
      }
    }
  assert.equal(new Set(EXITS).size, 6);
  assert.equal(new Set(ROADS.map((road) => ROAD_NAMES[road])).size, ROADS.length);
});

test("there is a way between every two roads of the net, and no step of it is missing", () => {
  for (const from of ROADS)
    for (const to of ROADS) {
      const way = route(from, to);
      assert.ok(way, `${from} ${to}`);
      assert.equal(way.length === 0, from === to);
      assert.ok(way.length <= 6);
      let at: LinkedRoad = from;
      for (const next of way) {
        assert.ok(JOINTS[at].some((joint) => joint.left === next || joint.right === next));
        at = next;
      }
      assert.equal(at, to);
    }
  assert.deepEqual(route("road9", "ninety"), ["ring", "ninety"]);
  assert.deepEqual(route("hara", "haram"), ["haram"]);
  assert.deepEqual(route("nile", "country"), ["ezba", "country"]);
  assert.deepEqual(route("mehwar", "alex-corniche"), ["desert", "alex-corniche"]);
  assert.equal(route("sea", "hara"), null);
  assert.ok(!isLinked("sea"));
});

test("the square is on a straight part, clear of the service bays", () => {
  const s = placeJunction(0.77, 600, (at) => (at > 440 && at < 480 ? (at - 440) / 30 : at >= 480 ? 1.33 : 0), (at) => at > 495 && at < 520);
  assert.ok(s > 530, String(s));
});

test("only a vehicle that drove out through the opening changes road", () => {
  assert.equal(wayOut(0, 10 + DEEP + 0.5, 10), "right");
  assert.equal(wayOut(-3, -10 - DEEP - 0.5, 10), "left");
  assert.equal(wayOut(0, 9, 10), null);
  assert.equal(wayOut(MOUTH + 1, 30, 10), null);
  assert.ok(inMouth(0) && !inMouth(MOUTH));
  assert.ok(nearJunction(598, 3, 600) && !nearJunction(40, 3, 600));
  const openings = [{ s: 100, right: "ring" }, { s: 300, left: "hara", right: "haram" }] as const;
  assert.ok(nearOpening(305, openings, 600) && !nearOpening(200, openings, 600));
  assert.deepEqual(openingTo(openings, "hara"), { s: 300, side: "left" });
  assert.equal(openingTo(openings, "shubra"), null);
});
