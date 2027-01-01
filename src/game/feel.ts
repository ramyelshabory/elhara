/** How a vehicle carries its weight: springs, lean, tyres, and what the camera does with speed. */
export type Ride = "tuktuk" | "moto" | "bus" | "car" | "scooter" | "bicycle";

/** A weight on a spring. It overshoots a little and settles, which is what heavy things do. */
export type Spring = { at: number; pace: number };
export const newSpring = (): Spring => ({ at: 0, pace: 0 });
export function stepSpring(spring: Spring, goal: number, stiff: number, damp: number, dt: number) {
  // Small steps keep it calm on a slow phone.
  const steps = Math.max(1, Math.ceil(dt / 0.012));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    spring.pace += ((goal - spring.at) * stiff - spring.pace * damp) * h;
    spring.at += spring.pace * h;
  }
  return spring.at;
}

/** Soft and tall leans a lot, low and heavy leans little. In radians at full lock. */
const ROLL: Record<Ride, number> = { tuktuk: 0.13, moto: 0.1, bus: 0.065, car: 0.075, scooter: 0, bicycle: 0 };
const PITCH: Record<Ride, number> = { tuktuk: 1, moto: 0.8, bus: 0.6, car: 0.75, scooter: 0.8, bicycle: 0.45 };
export const SPRINGS: Record<Ride, { stiff: number; damp: number }> = {
  tuktuk: { stiff: 95, damp: 9.5 },
  moto: { stiff: 90, damp: 10 },
  bus: { stiff: 42, damp: 7.5 },
  car: { stiff: 110, damp: 13 },
  scooter: { stiff: 110, damp: 12 },
  bicycle: { stiff: 120, damp: 14 },
};

/** Positive dips the nose. Gas lifts it, nitro lifts it more, and the brake pushes it down. */
export function leanForward(ride: Ride, accel: number, boosting = false) {
  const squat = Math.max(-0.045, Math.min(0.085, -accel * 0.0075));
  return (squat - (boosting ? 0.028 : 0)) * PITCH[ride];
}

/** Positive follows the steering: the body leans out of the bend, further when it slides. */
export function leanOut(ride: Ride, steer: number, speed: number, drifting: boolean) {
  const turn = Math.max(-1, Math.min(1, steer));
  return turn * ROLL[ride] * Math.min(1, Math.abs(speed) / 7) * (drifting ? 1.35 : 1);
}

/** 0 while the tyres hold, 1 when they let go: a hard turn close to top speed. */
export function slipShare(steer: number, speed: number, top: number) {
  const turn = (Math.abs(steer) - 0.55) / 0.45;
  const fast = (speed / Math.max(1, top) - 0.68) / 0.32;
  return Math.max(0, Math.min(1, turn)) * Math.max(0, Math.min(1, fast));
}

/** How quickly a slide dies out. The lower it is, the longer the back keeps going. */
export const gripHold = (slip: number) => 5.5 - 1.3 * slip;

/** Do the tyres leave black on the road, and how dark? */
export function skidDepth(speed: number, side: number, brake: boolean, drifting: boolean) {
  if (Math.abs(speed) < 3) return 0;
  const slide = Math.max(0, Math.min(1, (Math.abs(side) - 1.1) / 2.2));
  const locked = brake && speed > 7 ? Math.min(0.75, (speed - 7) * 0.18) : 0;
  return Math.max(slide, locked, drifting ? 0.8 : 0);
}

/** The view widens with speed and opens up under nitro, from 54 to 75 degrees. */
export function viewAngle(base: number, speed: number, boosting: boolean) {
  const pace = Math.min(1, Math.abs(speed) / 17);
  return base + 12 * pace * pace + (boosting ? 9 * Math.min(1, Math.abs(speed) / 9) : 0);
}

/** A tremble in the hands at high speed, in meters. Nothing below twelve meters a second. */
export const speedTremble = (speed: number) => Math.max(0, Math.min(1, (Math.abs(speed) - 12) / 7)) * 0.012;

/** Puffs a second from the pipe: a slow beat at rest, and more with the pedal down. */
export const exhaustRate = (throttle: boolean, speed: number, boosting: boolean) => (boosting ? 16 : throttle ? (Math.abs(speed) < 5 ? 11 : 6) : 2.2);

/** How far a wheel is pushed up by the road, in meters: small stones always, and a bump as it passes. */
export function wheelLift(way: number, index: number, bump: number) {
  const road = (Math.sin(way * 2.7 + index * 2.1) + Math.sin(way * 6.1 + index * 4.3) * 0.5) * 0.006;
  return Math.max(-0.008, road) + 0.1 * Math.sin(Math.PI * Math.max(0, Math.min(1, bump)));
}
