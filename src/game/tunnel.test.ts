import assert from "node:assert/strict";
import { test } from "node:test";
import { CatmullRomCurve3, Vector3 } from "three";
import { route } from "./junction.ts";
import { CAIRO_TRACKS, planStreet } from "./streets.ts";
import { TUBE, fitsTunnel, gloomAt, layTubes, pastTube } from "./tunnel.ts";
import { fitsRoad } from "./wild-roads.ts";

const track = CAIRO_TRACKS.find((item) => item.id === "azhar")!;
const curve = new CatmullRomCurve3(track.knots.slice(0, -1).map((p) => new Vector3(p.x, 0, p.z)), true);
const length = curve.getLength();
const at = (s: number) => {
  const u = (((s % length) + length) % length) / length;
  const [p, t] = [curve.getPointAt(u), curve.getTangentAt(u)];
  return { x: p.x, z: p.z, tx: t.x, tz: t.z, rx: -t.z, rz: t.x, yaw: Math.atan2(-t.x, -t.z) };
};
const plan = planStreet("azhar", track.half, length, at);

test("three hundred and fifty meters each way, on a straight part, between downtown and Salah Salem", () => {
  const [out, back] = plan.tubes!;
  const [downtown, salah] = plan.openings;
  for (const tube of plan.tubes!) {
    assert.equal(tube.to - tube.from, TUBE);
    for (let s = tube.from; s < tube.to; s += 10) assert.ok(Math.abs(Math.atan2(Math.sin(at(s).yaw - at(tube.from).yaw), Math.cos(at(s).yaw - at(tube.from).yaw))) < 0.12);
  }
  assert.ok(downtown!.right === "downtown" && downtown!.s < out!.from && salah!.right === "salah" && salah!.s > out!.to && salah!.s < back!.from);
  assert.deepEqual(route("downtown", "ninety"), ["azhar", "salah", "ninety"]);
});
test("dark inside, daylight at the portals, and nobody stops under the vault", () => {
  const tubes = layTubes(length);
  assert.equal(gloomAt(200, tubes, length), 1);
  assert.equal(gloomAt(20, tubes, length), 0);
  assert.ok(gloomAt(55, tubes, length) > 0 && gloomAt(55, tubes, length) < 1);
  for (let s = 0; s < length * 2; s += 3) {
    const stop = pastTube(s, tubes, length);
    assert.ok(stop >= s && stop - s < TUBE + 30);
    assert.equal(gloomAt(stop, tubes, length), 0);
    assert.equal(pastTube(stop, tubes, length), stop);
  }
});
test("buses go by the streets above", () => {
  assert.ok(!fitsTunnel("bus") && !fitsRoad("azhar", "micro") && fitsRoad("azhar", "car") && fitsRoad("salah", "bus"));
});
