import type { StreetBox, StreetPerson, StreetSample } from "./street-kit";

/** Cells of the facade atlas, in pixels from the top left. */
export const ATLAS = { width: 2048, height: 864 };
export const SHOPS = ["بقالة", "قهوة", "مخبز", "حلاق", "عطارة", "عصير", "خضار", "موبايلات"] as const;

export type Cell =
  | { kind: "shop"; index: number }
  | { kind: "shutter" | "ajar" | "glass" | "lit" | "door" | "screen" | "rail" | "stripe" | "plain" };

export function cellRect(cell: Cell): [number, number, number, number] {
  if (cell.kind === "shop") return [(cell.index % 4) * 512, Math.floor(cell.index / 4) * 288, 512, 288];
  const order = ["shutter", "ajar", "glass", "lit", "door", "screen", "rail", "stripe"] as const;
  if (cell.kind === "plain") return [8, 836, 24, 20];
  return [order.indexOf(cell.kind) * 256, 576, 256, 256];
}

export type Vec = [number, number, number];
/** Corners go bottom left, bottom right, top right, top left, as seen from the street. */
export type Quad = { corners: [Vec, Vec, Vec, Vec]; cell: Cell; tint: number };
export type Theme = "hara" | "corniche" | "alleys";

export type FacadeKit = {
  walls: StreetBox[];
  bricks: StreetBox[];
  boxes: StreetBox[];
  rounds: StreetBox[];
  quads: Quad[];
  ads: Array<Quad & { ad: number }>;
  people: StreetPerson[];
  /** Open lots between buildings, for trees. */
  gaps: Array<{ x: number; z: number }>;
};

const PLASTER: Record<Theme, number[]> = {
  hara: [0xe8b98a, 0xf0d9a0, 0xe9dcc0, 0xe3a08a, 0xf3e6cc, 0xd9b98c, 0xf0c49a, 0xc9cfb4],
  corniche: [0xf6f1e4, 0xd5e4ea, 0xf3e2bd, 0xf7ede0, 0xe6d3c4, 0xcfe0da],
  alleys: [0xd8a878, 0xe0c08c, 0xcf9a74, 0xe6cfa6, 0xc99078, 0xd6c49c],
};
const SHUTTERS = [0x3f7d5a, 0x7a4a2c, 0x3c6f94, 0x5b7a3a, 0x8a5a34];
const CLOTH = [0xf7f7f4, 0xd3455b, 0x2f68b4, 0xf2c14e, 0x5fa87a, 0xe98a4a];
const AWNINGS = [0xc8402f, 0x2a6aa3, 0xe0812f, 0x2f7d4b, 0xd8a81c, 0x7a4a9a];
const PRODUCE = [0xd23c2a, 0xf0a020, 0x4f9a3a, 0xf2d04a, 0x8a3a6a];

const GROUND = 2.75;
const FLOOR = 2.15;
/** Buildings stand at the back edge of the sidewalk. */
export const FACE = 2.6;

function mix(index: number) {
  let a = Math.imul(index + 1, 0x6d2b79f5);
  a = Math.imul(a ^ (a >>> 15), 1 | a);
  return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
}

function pick<T>(list: readonly T[], index: number) {
  return list[Math.floor(mix(index) * list.length) % list.length]!;
}

type Lot = { x: number; z: number; rx: number; rz: number; w: number; d: number };

function lotCorners(lot: Lot): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) {
    out.push([lot.x + lot.rx * lot.w * a - lot.rz * lot.d * b, lot.z + lot.rz * lot.w * a + lot.rx * lot.d * b]);
  }
  return out;
}

/** Separating-axis test for two turned rectangles. */
function lotsTouch(a: Lot, b: Lot) {
  if (Math.hypot(a.x - b.x, a.z - b.z) > (a.w + a.d + b.w + b.d) / 2) return false;
  const ca = lotCorners(a);
  const cb = lotCorners(b);
  for (const [ax, az] of [[a.rx, a.rz], [-a.rz, a.rx], [b.rx, b.rz], [-b.rz, b.rx]] as const) {
    const pa = ca.map(([x, z]) => x * ax + z * az);
    const pb = cb.map(([x, z]) => x * ax + z * az);
    if (Math.max(...pa) < Math.min(...pb) + 0.12 || Math.max(...pb) < Math.min(...pa) + 0.12) return false;
  }
  return true;
}

export function buildFacades(samples: StreetSample[], roadHalf: number, theme: Theme, adCount: number, light = false): FacadeKit {
  const kit: FacadeKit = { walls: [], bricks: [], boxes: [], rounds: [], quads: [], ads: [], people: [], gaps: [] };
  const lots: Lot[] = [];
  const clear = (x: number, z: number) => {
    let near = Infinity;
    for (const s of samples) near = Math.min(near, Math.hypot(s.x - x, s.z - z));
    return near;
  };
  let n = 0;
  const cx = samples.reduce((sum, point) => sum + point.x, 0) / Math.max(1, samples.length);
  const cz = samples.reduce((sum, point) => sum + point.z, 0) / Math.max(1, samples.length);

  for (const side of [-1, 1] as const) {
    const line = samples.map((p) => ({ x: p.x + p.rx * side * (roadHalf + FACE), z: p.z + p.rz * side * (roadHalf + FACE), nx: p.rx * side, nz: p.rz * side }));
    const steps = line.map((p, i) => Math.hypot(line[(i + 1) % line.length]!.x - p.x, line[(i + 1) % line.length]!.z - p.z));
    const total = steps.reduce((sum, step) => sum + step, 0);
    const at = (dist: number) => {
      let left = dist;
      let i = 0;
      while (i < steps.length - 1 && left > steps[i]!) left -= steps[i++]!;
      const a = line[i]!;
      const b = line[(i + 1) % line.length]!;
      const t = steps[i]! > 0 ? Math.min(1, left / steps[i]!) : 0;
      return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, nx: a.nx, nz: a.nz };
    };

    let dist = side > 0 ? 3 : 0;
    let run = 0;
    while (dist < total - 6) {
      const seed = n * 17 + (side > 0 ? 5 : 11);
      const w = 5.8 + mix(seed) * 1.7;
      const a = at(dist);
      const b = at(dist + w);
      const chord = Math.hypot(b.x - a.x, b.z - a.z);
      if (chord < w * 0.86) {
        dist += 1.5;
        continue;
      }
      const mid = at(dist + w / 2);
      if (theme === "corniche") {
        let nearest = Infinity;
        let roadD = 0;
        for (const point of samples) {
          const gap = Math.hypot(point.x - mid.x, point.z - mid.z);
          if (gap < nearest) {
            nearest = gap;
            roadD = Math.hypot(point.x - cx, point.z - cz);
          }
        }
        if (Math.hypot(mid.x - cx, mid.z - cz) > roadD + 0.8) {
          dist += w;
          continue;
        }
      }
      let nx = -(b.z - a.z) / chord;
      let nz = (b.x - a.x) / chord;
      if (nx * mid.nx + nz * mid.nz < 0) {
        nx = -nx;
        nz = -nz;
      }
      const fx = (a.x + b.x) / 2;
      const fz = (a.z + b.z) / 2;
      let lot: Lot | null = null;
      for (const d of [4.8, 3, 1.4]) {
        const tryLot: Lot = { x: fx + (nx * d) / 2, z: fz + (nz * d) / 2, rx: -nz, rz: nx, w: chord - 0.06, d };
        const open = [...lotCorners(tryLot), [fx, fz] as [number, number], [tryLot.x, tryLot.z] as [number, number]];
        if (open.every(([x, z]) => clear(x, z) > roadHalf + 1.75) && !lots.some((other) => lotsTouch(other, tryLot))) {
          lot = tryLot;
          break;
        }
      }
      if (!lot) {
        dist += 1.5;
        continue;
      }
      lots.push(lot);
      raise(kit, lot, { fx, fz, nx, nz }, theme, seed, n, adCount, light);
      n++;
      run++;
      dist += w;
      if (run % 7 === 0) {
        const gap = at(dist + 1.6);
        kit.gaps.push({ x: gap.x + gap.nx * 0.6, z: gap.z + gap.nz * 0.6 });
        dist += 3.2;
      }
    }
  }

  if (theme !== "corniche") hangBunting(kit, samples, roadHalf);
  return kit;
}

function raise(
  kit: FacadeKit,
  lot: Lot,
  face: { fx: number; fz: number; nx: number; nz: number },
  theme: Theme,
  seed: number,
  n: number,
  adCount: number,
  light: boolean,
) {
  const { fx, fz, nx, nz } = face;
  const rx = -nz;
  const rz = nx;
  const w = lot.w;
  const yaw = Math.atan2(-rz, rx);
  const floors = theme === "corniche" ? 4 + Math.floor(mix(seed + 1) * (light ? 2 : 4)) : theme === "alleys" ? 2 + Math.floor(mix(seed + 1) * 3) : 2 + Math.floor(mix(seed + 1) * 4);
  const height = GROUND + floors * FLOOR + 0.35;
  const brick = theme !== "corniche" && n % 5 === 3;
  const wall = pick(PLASTER[theme], seed + 2);
  const shutter = pick(SHUTTERS, seed + 3);
  const shop = n % SHOPS.length;
  const hasAd = adCount > 0 && n % 4 === 1 && floors >= 2;

  // r runs along the front, o comes out towards the road.
  const spot = (r: number, y: number, o: number): Vec => [fx + rx * r - nx * o, y, fz + rz * r - nz * o];
  const box = (r: number, y: number, o: number, sx: number, sy: number, sz: number, tint: number) => {
    const [x, yy, z] = spot(r, y, o);
    kit.boxes.push({ x, y: yy, z, yaw, sx, sy, sz, tint });
  };
  const pane = (r0: number, r1: number, y0: number, y1: number, o: number, cell: Cell, tint = 0xffffff) => {
    kit.quads.push({ corners: [spot(r0, y0, o), spot(r1, y0, o), spot(r1, y1, o), spot(r0, y1, o)], cell, tint });
  };

  (brick ? kit.bricks : kit.walls).push({
    x: lot.x,
    y: height / 2,
    z: lot.z,
    yaw,
    sx: w,
    sy: height,
    sz: lot.d,
    tint: brick ? 0xffffff : wall,
  });
  // Roof edge and a floor band.
  box(0, height + 0.04, 0.02, w + 0.1, 0.26, 0.3, brick ? 0xb9b2a6 : 0xf4ecdd);
  box(0, GROUND + 0.12, 0.05, w, 0.16, 0.18, brick ? 0xb9b2a6 : 0xf4ecdd);

  // Shop.
  pane(-w * 0.47, w * 0.47, 0.1, GROUND, 0.03, { kind: "shop", index: shop });
  const cloth = AWNINGS[(n + shop) % AWNINGS.length]!;
  const reach = 1.05;
  kit.quads.push({
    corners: [spot(-w * 0.46, 1.72, reach), spot(w * 0.46, 1.72, reach), spot(w * 0.46, 2.12, 0.06), spot(-w * 0.46, 2.12, 0.06)],
    cell: { kind: "stripe" },
    tint: cloth,
  });
  pane(-w * 0.46, w * 0.46, 1.56, 1.73, reach, { kind: "stripe" }, cloth);
  stockShop(shop, w, seed, box, light);

  // Upper floors.
  const cols = w > 6.6 ? [-0.32, 0, 0.32] : [-0.25, 0.25];
  for (let floor = 0; floor < floors; floor++) {
    const base = GROUND + 0.2 + floor * FLOOR;
    if (hasAd && floor === 0) continue;
    const terrace = floor % 2 === (n % 2) && theme !== "alleys" ? -1 : floor === 1 ? (n % cols.length) : -1;
    const wide = floor % 2 === (n % 2) && theme !== "alleys";
    cols.forEach((share, col) => {
      const r = share * w;
      const roll = mix(seed + floor * 13 + col * 7);
      const balcony = wide ? col !== cols.length - 1 || cols.length === 2 : terrace === col;
      if (balcony) {
        pane(r - 0.42, r + 0.42, base + 0.02, base + 1.66, 0.03, { kind: "door" }, shutter);
      } else {
        const kind = theme === "alleys" && roll > 0.72 ? "screen" : roll < 0.4 ? "shutter" : roll < 0.68 ? "ajar" : roll < 0.86 ? "glass" : "lit";
        const tint = kind === "shutter" || kind === "ajar" || kind === "screen" ? (kind === "screen" ? 0x8a5a34 : shutter) : 0xffffff;
        pane(r - 0.42, r + 0.42, base + 0.45, base + 1.6, 0.03, { kind }, tint);
        if (!light) box(r, base + 0.4, 0.08, 1, 0.08, 0.2, 0xe9dfcd);
        if (kind === "screen") box(r, base + 1.68, 0.16, 1.04, 0.1, 0.36, 0x6b4426);
      }
      if (!balcony && !light && roll > 0.3 && roll < 0.62) {
        box(r + 0.66, base + 0.72, 0.17, 0.5, 0.36, 0.28, 0xdfe3e6);
        box(r + 0.66, base + 0.72, 0.32, 0.24, 0.24, 0.02, 0x6d757c);
      }
    });
    if (wide) {
      const span = cols.length === 2 ? w * 0.84 : w * 0.62;
      const mid = cols.length === 2 ? 0 : -w * 0.16;
      balconyAt(kit, spot, pane, box, mid, span, base, seed + floor, light);
    } else if (terrace >= 0) {
      balconyAt(kit, spot, pane, box, cols[terrace]! * w, 1.7, base, seed + floor, light);
    }
  }

  if (hasAd) {
    const y0 = GROUND + 0.28;
    const half = Math.min(2.1, w * 0.36);
    box(0, y0 + half * 0.5, 0.06, half * 2 + 0.2, half + 0.18, 0.1, 0x2b2622);
    kit.ads.push({
      corners: [spot(-half, y0, 0.13), spot(half, y0, 0.13), spot(half, y0 + half, 0.13), spot(-half, y0 + half, 0.13)],
      cell: { kind: "plain" },
      tint: 0xffffff,
      ad: ((n - 1) / 4) % adCount,
    });
  }

  // Roof life.
  if (n % 3 !== 2) {
    const [x, , z] = spot(-w * 0.24, 0, -0.9);
    kit.rounds.push({ x, y: height + 0.62, z, yaw: 0, sx: 0.8, sy: 0.95, sz: 0.8, tint: n % 2 ? 0x2f6f9f : 0xd9d4c8 });
  }
  if (n % 2 === 0) {
    const [x, , z] = spot(w * 0.22, 0, -0.5);
    kit.boxes.push({ x, y: height + 0.45, z, yaw: yaw + 0.5, sx: 0.06, sy: 0.7, sz: 0.06, tint: 0x5b5f63 });
    kit.boxes.push({ x, y: height + 0.85, z, yaw: yaw + 0.5, sx: 0.72, sy: 0.6, sz: 0.06, tint: 0xd5d9dc });
  }
  if (brick) for (const r of [-0.42, 0.42]) box(r * w, height + 0.5, -0.25, 0.16, 0.9, 0.16, 0xa9a297);
}

function balconyAt(
  kit: FacadeKit,
  spot: (r: number, y: number, o: number) => Vec,
  pane: (r0: number, r1: number, y0: number, y1: number, o: number, cell: Cell, tint?: number) => void,
  box: (r: number, y: number, o: number, sx: number, sy: number, sz: number, tint: number) => void,
  r: number,
  span: number,
  base: number,
  seed: number,
  light: boolean,
) {
  const out = 0.78;
  const left = r - span / 2;
  const right = r + span / 2;
  box(r, base - 0.04, out / 2, span, 0.12, out, 0xd9cdb8);
  // One rail cell covers about 1.7 m, so split long balconies.
  const parts = Math.max(1, Math.round(span / 1.7));
  for (let i = 0; i < parts; i++) {
    pane(left + (span * i) / parts, left + (span * (i + 1)) / parts, base + 0.02, base + 0.66, out - 0.03, { kind: "rail" }, 0x2a2c2e);
  }
  for (const edge of [left + 0.02, right - 0.02]) {
    kit.quads.push({
      corners: [spot(edge, base + 0.02, 0.02), spot(edge, base + 0.02, out - 0.03), spot(edge, base + 0.66, out - 0.03), spot(edge, base + 0.66, 0.02)],
      cell: { kind: "rail" },
      tint: 0x2a2c2e,
    });
  }
  if (mix(seed + 31) > 0.45) {
    const count = Math.min(5, Math.max(2, Math.floor(span / 0.55)));
    for (let i = 0; i < count; i++) {
      const at = left + 0.3 + i * 0.5;
      const drop = 0.42 + mix(seed + i * 3) * 0.3;
      pane(at, at + 0.38, base + 0.6 - drop, base + 0.6, out + 0.05, { kind: "plain" }, CLOTH[Math.floor(mix(seed + i) * CLOTH.length)]!);
    }
  }
  if (!light && mix(seed + 47) > 0.6) {
    box(right - 0.25, base + 0.16, out - 0.22, 0.26, 0.24, 0.26, 0xb5653a);
    box(right - 0.25, base + 0.42, out - 0.22, 0.34, 0.32, 0.34, 0x3f8a48);
  }
  if (mix(seed + 59) > 0.55) {
    const [x, y, z] = spot(r - 0.1, base + 0.42, 0.42);
    const [ox, , oz] = spot(r - 0.1, 0, 1.42);
    kit.people.push({ x, y, z, yaw: Math.atan2(-(ox - x), -(oz - z)), phase: mix(seed) * 6, scale: 0.9, spot: "balcony" });
  }
}

function stockShop(
  shop: number,
  w: number,
  seed: number,
  box: (r: number, y: number, o: number, sx: number, sy: number, sz: number, tint: number) => void,
  light: boolean,
) {
  const crates = (from: number, count: number, tints: number[]) => {
    for (let i = 0; i < count; i++) {
      const r = from + i * 0.62;
      box(r, 0.34, 0.5, 0.54, 0.28, 0.46, 0xb98350);
      box(r, 0.52, 0.5, 0.46, 0.12, 0.38, tints[(i + seed) % tints.length]!);
    }
  };
  if (shop === 1) {
    for (const r of light ? [-w * 0.22] : [-w * 0.28, w * 0.2]) {
      box(r, 0.52, 0.72, 0.5, 0.05, 0.5, 0xd8d2c4);
      box(r, 0.32, 0.72, 0.07, 0.38, 0.07, 0x4a4038);
      for (const chair of [-0.5, 0.5]) {
        box(r + chair, 0.3, 0.72, 0.28, 0.06, 0.28, 0x7a4a2c);
        box(r + chair * 1.26, 0.48, 0.72, 0.05, 0.36, 0.28, 0x7a4a2c);
      }
    }
  } else if (shop === 6 || shop === 5) crates(-w * 0.38, light ? 3 : 5, PRODUCE);
  else if (shop === 0) crates(-w * 0.38, light ? 2 : 3, [0x3c7ab8, 0xd23c2a, 0xf2d04a]);
  else if (shop === 4) crates(w * 0.08, light ? 2 : 3, [0xc77a24, 0x8a4a22, 0xb8a13a]);
  else if (shop === 2) box(-w * 0.26, 0.5, 0.45, 1.5, 0.6, 0.4, 0xe0b878);
}

/** Paper flags on a sagging line across the street. */
function hangBunting(kit: FacadeKit, samples: StreetSample[], roadHalf: number) {
  const reach = roadHalf + FACE - 0.1;
  for (let i = 9; i < samples.length - 4; i += 15) {
    const p = samples[i]!;
    const flags = 18;
    for (let k = 0; k < flags; k++) {
      const place = (t: number): Vec => {
        const o = (t * 2 - 1) * reach;
        return [p.x + p.rx * o, 5.7 - Math.sin(t * Math.PI) * 0.9, p.z + p.rz * o];
      };
      const a = place(k / flags);
      const b = place((k + 0.72) / flags);
      const m: Vec = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.46, (a[2] + b[2]) / 2];
      kit.quads.push({ corners: [m, m, b, a], cell: { kind: "plain" }, tint: CLOTH[(k + i) % CLOTH.length]! });
    }
  }
}
