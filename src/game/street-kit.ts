export type StreetSample = {
  x: number;
  z: number;
  tx: number;
  tz: number;
  rx: number;
  rz: number;
  yaw: number;
};

export type StreetBox = {
  x: number;
  y: number;
  z: number;
  yaw: number;
  sx: number;
  sy: number;
  sz: number;
  tint: number;
};

export type StreetPerson = {
  x: number;
  y: number;
  z: number;
  yaw: number;
  phase: number;
  scale: number;
  spot: "balcony";
};
