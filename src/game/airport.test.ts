import assert from "node:assert/strict";
import { test } from "node:test";
import { CatmullRomCurve3, Vector3 } from "three";
import { AIRPORT_SPOKEN, ARM_GAP, ARRIVING, arrivals, departure, gatePace, layAirport } from "./airport.ts";
import { dealOffers, sendAcross, sendFromAirport, tripFare } from "./fare-rules.ts";
import { ROAD_NAMES, between, homeOf, route, type LinkedRoad } from "./junction.ts";
import { onServiceBay, setStations } from "./pits.ts";
import { CAIRO_TRACKS, planStreet } from "./streets.ts";
import { CLIPS, clipName } from "./voice-clips.ts";

const track = CAIRO_TRACKS.find((item) => item.id === "airport")!;
const curve = new CatmullRomCurve3(track.knots.slice(0, -1).map((p) => new Vector3(p.x, 0, p.z)), true);
const length = curve.getLength();
const at = (s: number) => {
  const u = (((s % length) + length) % length) / length;
  const [p, t] = [curve.getPointAt(u), curve.getTangentAt(u)];
  return { x: p.x, z: p.z, tx: t.x, tz: t.z, rx: -t.z, rz: t.x, yaw: Math.atan2(-t.x, -t.z) };
};

test("in through the gate, past departures and arrivals, and out through the other gate", () => {
  const plan = planStreet("airport", track.half, length, at);
  const door = plan.openings[0]!;
  const lay = layAirport(length);
  const order = [door.s, lay.gateIn, lay.departFrom, lay.departTo, lay.arriveFrom, lay.arriveTo, lay.gateOut, length];
  for (let i = 1; i < order.length; i++) assert.ok(order[i]! > order[i - 1]! + 25, String(order));
  assert.deepEqual(plan.gates, [lay.gateIn, lay.gateOut]);
  setStations(track.stations!);
  for (const s of [lay.gateIn, lay.gateOut, ...arrivals(0, length, ARRIVING), ...[0, 1, 2, 3].map((turn) => departure(40, length, turn))]) assert.ok(!onServiceBay(s, length), String(s));
  setStations(null);
});

test("a vehicle always stops before the arm, however fast it came", () => {
  let [gap, speed] = [30, 24];
  for (let i = 0; i < 400; i++) {
    speed = Math.min(speed, gatePace(gap));
    gap -= speed / 60;
  }
  assert.ok(gap >= ARM_GAP - 0.01 && gap < ARM_GAP + 0.5, String(gap));
});

test("travellers wait ahead of the driver in front of arrivals, on this lap or the next", () => {
  const { arriveFrom, arriveTo } = layAirport(length);
  for (const along of [20, arriveFrom + 30, length * 0.9, length * 2.3]) {
    const spots = arrivals(along, length, 6);
    assert.equal(spots.length, 6);
    spots.forEach((s, i) => {
      assert.ok(s > along && (!i || s > spots[i - 1]!));
      assert.ok(s % length >= arriveFrom - 1 && s % length <= arriveTo);
    });
  }
  assert.ok(departure(length + 50, length, 2) > length + 50);
});

test("from the airport there is a way to every road, and its length is known", () => {
  for (const road of Object.keys(ROAD_NAMES) as LinkedRoad[]) {
    if (road === "airport") continue;
    const way = route("airport", road)!;
    assert.equal(way[0], "salah");
    assert.ok(between("airport", way, () => 1000) >= 0);
  }
  assert.ok(Math.abs(between("airport", ["salah", "ninety"], () => 1000) - (homeOf("salah", "ninety") - homeOf("salah", "airport")) * 1000) < 1);
  const offer = dealOffers(3)[0]!;
  const out = sendFromAirport(offer, ["salah", "ninety"], 900, 200, 1);
  assert.match(out.ask, /من المطار على التجمع/);
  assert.match(sendAcross(offer, ["salah", "airport"], 900, 200, 1).ask, /على المطار/);
  assert.ok(tripFare(out) > tripFare(sendAcross(offer, ["ring", "ninety"], 900, 200, 1)));
  for (const { voice, text } of AIRPORT_SPOKEN) assert.ok(CLIPS.has(clipName(voice, text)), text);
});
