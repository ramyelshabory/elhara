import * as THREE from "three";

export const TUK_PARTS = ["Body_Chassis", "Wheel_Front", "Wheel_Back_L", "Wheel_Back_R", "Handlebar"] as const;

export type TukRig = {
  body: THREE.Object3D;
  /** Everything that turns with the front wheel. */
  steer: THREE.Object3D[];
  wheels: THREE.Object3D[];
  wheelRadius: number;
  seat: THREE.Object3D;
  driverSeat: THREE.Object3D;
  lamps: [THREE.Object3D, THREE.Object3D];
  /** True when the front of the file looks along +Z. */
  facesPlusZ: boolean;
};

/** Finds the moving parts by name. A file without them gives null, with the missing names. */
export function bindTuk(model: THREE.Object3D): { rig: TukRig | null; missing: string[] } {
  const get = (name: string) => model.getObjectByName(name);
  const missing = TUK_PARTS.filter((name) => !get(name));
  if (missing.length) return { rig: null, missing: [...missing] };
  const body = get("Body_Chassis")!;
  const front = get("Wheel_Front")!;
  const back = [get("Wheel_Back_L")!, get("Wheel_Back_R")!];
  model.updateMatrixWorld(true);
  const at = (node: THREE.Object3D) => node.getWorldPosition(new THREE.Vector3());
  const facesPlusZ = at(front).z > at(back[0]!).z;
  const ahead = facesPlusZ ? 1 : -1;
  const spot = (name: string, x: number, y: number, z: number, turned = false) => {
    let node = get(name);
    if (!node) {
      node = new THREE.Object3D();
      node.name = name;
      node.position.set(x, y, z * ahead);
      body.add(node);
    }
    // People are made looking along +Z, so they turn around in a file that faces the other way.
    if (turned && !facesPlusZ) node.rotation.y += Math.PI;
    return node;
  };
  // Roll first, then steer, so a turned wheel still rolls along its own axis.
  front.rotation.order = "YXZ";
  const steer = [front, get("Handlebar")!, get("Fork_Front")].filter((node): node is THREE.Object3D => !!node);
  return {
    missing: [],
    rig: {
      body,
      steer,
      wheels: [front, ...back],
      wheelRadius: Math.max(0.12, at(front).y),
      seat: spot("Seat_Passenger_Anchor", 0, 0.345, -0.48, true),
      driverSeat: spot("Seat_Driver_Anchor", 0, 0.345, 0.38, true),
      lamps: [spot("Headlight_L", 0.255, 0.84, 1.3), spot("Headlight_R", -0.255, 0.84, 1.3)],
      facesPlusZ,
    },
  };
}

/** Where each of one to three riders sits across the back bench, in meters from its middle. */
export function benchPlace(index: number, riders: number) {
  return (index - (riders - 1) / 2) * 0.4;
}

/** How far the body dips under braking and squats under gas, in radians. */
export function bodyPitch(accel: number) {
  return Math.max(-0.03, Math.min(0.055, -accel * 0.0045));
}
