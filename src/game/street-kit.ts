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

export const SHOP_COLORS = [0x2f6b3a, 0x6b3f2a, 0xe0b15a, 0xc23b5a, 0x6b3f8c, 0xe07a32];
const PLASTER = [0xd7c4a3, 0xc9845a, 0xe6d3b3, 0xb86b4a, 0xefe2cf, 0xc9a27a, 0xf4e1c1, 0xa86b52];
const CLOTH = [0xf7f7f8, 0xc23b5a, 0x2457a6, 0xf2c14e];

function mix(index: number) {
  let a = Math.imul(index + 1, 0x6d2b79f5);
  a = Math.imul(a ^ (a >>> 15), 1 | a);
  return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
}

export function buildHaraKit(samples: StreetSample[], roadHalf: number) {
  const masses: StreetBox[] = [];
  const trims: StreetBox[] = [];
  const bases: StreetBox[] = [];
  const awnings: StreetBox[] = [];
  const windows: StreetBox[] = [];
  const balconies: StreetBox[] = [];
  const laundry: StreetBox[] = [];
  const units: StreetBox[] = [];
  const dishes: StreetBox[] = [];
  const tanks: StreetBox[] = [];
  const screens: StreetBox[] = [];
  const props: StreetBox[] = [];
  const ads: StreetBox[] = [];
  const people: StreetPerson[] = [];
  let n = 0;

  for (let i = 0; i < samples.length && n < 36; i += 8) {
    const point = samples[i]!;
    const ahead = samples[(i + 2) % samples.length]!;
    const bend = Math.hypot(point.tx - ahead.tx, point.tz - ahead.tz);
    if (bend > 0.42) continue;
    for (const side of [-1, 1] as const) {
      if (n >= 36) break;
      const floors = 3 + (n % 3);
      const depth = 4.3 + (n % 3) * 0.3;
      const width = 6.1 + (n % 4) * 0.2;
      const floorH = 2.05;
      const h = 4.4 + floors * floorH;
      const plaster = PLASTER[n % PLASTER.length]!;
      const shop = n % 6;
      const outward = roadHalf + 1.7 + depth / 2;
      const cx = point.x + point.rx * side * outward;
      const cz = point.z + point.rz * side * outward;
      const face = roadHalf + 1.5;
      const fx = point.x + point.rx * side * face;
      const fz = point.z + point.rz * side * face;
      const faceYaw = Math.atan2(-side * point.rx, -side * point.rz);
      masses.push({ x: cx, y: h / 2, z: cz, yaw: point.yaw, sx: depth, sy: h, sz: width, tint: plaster });
      trims.push({ x: cx, y: h - 0.12, z: cz, yaw: point.yaw, sx: depth + 0.2, sy: 0.28, sz: width + 0.16, tint: 0xefe6d6 });
      bases.push({
        x: point.x + point.rx * side * (roadHalf + 1.72),
        y: 1.2,
        z: point.z + point.rz * side * (roadHalf + 1.72),
        yaw: point.yaw,
        sx: 0.28,
        sy: 2.4,
        sz: width * 0.94,
        tint: 0x241c18,
      });
      awnings.push({
        x: point.x + point.rx * side * (roadHalf + 1.05),
        y: 2.55,
        z: point.z + point.rz * side * (roadHalf + 1.05),
        yaw: point.yaw,
        sx: 1.15,
        sy: 0.1,
        sz: width * 0.98,
        tint: SHOP_COLORS[shop]!,
      });
      ads.push({ x: fx, y: 3.2, z: fz, yaw: faceYaw, sx: 3.1, sy: 1.15, sz: 1, tint: shop });
      for (let floor = 0; floor < floors; floor++) {
        const yy = 4.85 + floor * floorH;
        if (yy > h - 0.8) continue;
        for (const col of [-1.2, 1.2]) {
          windows.push({
            x: fx + point.tx * col,
            y: yy,
            z: fz + point.tz * col,
            yaw: faceYaw,
            sx: 0.82,
            sy: 1.05,
            sz: 1,
            tint: mix(n + floor) > 0.7 ? 0xf3d7a4 : 0x9ec4de,
          });
        }
        if (floor === 0 || floor === 2) {
          balconies.push({
            x: point.x + point.rx * side * (face + 0.42),
            y: yy - 0.72,
            z: point.z + point.rz * side * (face + 0.42),
            yaw: point.yaw,
            sx: 0.75,
            sy: 0.08,
            sz: 2.3,
            tint: 0x8d8478,
          });
        }
      }
      if (n % 2 === 0) {
        laundry.push({
          x: fx + point.tx * 0.2,
          y: 5.3,
          z: fz + point.tz * 0.2,
          yaw: point.yaw,
          sx: 0.08,
          sy: 0.62,
          sz: 0.85,
          tint: CLOTH[n % CLOTH.length]!,
        });
        people.push({
          x: fx,
          y: 5.15,
          z: fz,
          yaw: Math.atan2(side * point.rx, side * point.rz),
          phase: mix(n) * 6,
          scale: 0.9,
          spot: "balcony",
        });
      }
      if (n % 3 !== 0) {
        units.push({
          x: fx + point.tx * -1.7,
          y: 5.15,
          z: fz + point.tz * -1.7,
          yaw: point.yaw,
          sx: 0.22,
          sy: 0.32,
          sz: 0.5,
          tint: 0xd5dbe2,
        });
      }
      if (n % 3 === 1) dishes.push({ x: cx - point.tx, y: h + 0.2, z: cz - point.tz, yaw: n, sx: 0.85, sy: 0.1, sz: 0.85, tint: 0xc5ccd4 });
      if (n % 4 === 0) tanks.push({ x: cx + point.tx, y: h + 0.45, z: cz + point.tz, yaw: 0, sx: 0.7, sy: 0.85, sz: 0.7, tint: 0x2c3138 });
      if (n % 5 === 0) screens.push({ x: fx + point.tx * 1.2, y: 5.4, z: fz + point.tz * 1.2, yaw: faceYaw, sx: 0.9, sy: 1.35, sz: 1, tint: 0x4a3428 });
      const propOut = roadHalf + 0.95;
      props.push({
        x: point.x + point.rx * side * propOut + point.tx * (n % 2 ? 1.1 : -1.1),
        y: 0.2,
        z: point.z + point.rz * side * propOut + point.tz * (n % 2 ? 1.1 : -1.1),
        yaw: point.yaw,
        sx: shop === 1 ? 0.34 : 0.42,
        sy: shop === 1 ? 0.42 : 0.26,
        sz: shop === 1 ? 0.34 : 0.42,
        tint: shop === 1 ? 0x6b3f2a : 0xc9845a,
      });
      n++;
    }
  }

  return { masses, trims, bases, awnings, windows, balconies, laundry, units, dishes, tanks, screens, props, ads, people };
}
