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

type Vec = [number, number, number];
/** Corners go bottom left, bottom right, top right, top left, as seen from the street. */
export type Quad = { corners: [Vec, Vec, Vec, Vec]; cell: Cell; tint: number };
export type Theme = "hara" | "corniche" | "alleys" | "ninety" | "mehwar" | "road9" | "shubra" | "alex" | "haram" | "nile" | "sea" | "downtown" | "country" | "ring" | "ezba" | "desert" | "azhar" | "salah" | "airport";
/** A wall of glass panels. `u` and `v` say how many times the panel picture repeats. */
export type GlassWall = { corners: [Vec, Vec, Vec, Vec]; u: number; v: number; tint: number };

/** The eight shop signs of each street. */
export const SHOP_SETS: Record<Theme, readonly string[]> = {
  hara: SHOPS,
  corniche: SHOPS,
  alleys: SHOPS,
  ninety: ["بنك", "كافيه", "مول", "صيدلية", "مطعم", "معرض سيارات", "عيادات", "جيم"],
  mehwar: ["هايبر", "كافيه", "مول", "مطعم", "صيدلية", "أثاث", "بنك", "حضانة"],
  road9: ["مكتبة", "كافيه", "مخبز", "جاليري", "أنتيكات", "آيس كريم", "ورد", "بيتزا"],
  shubra: ["قطع توك توك", "قهوة", "كشري", "أحذية", "ملابس", "عصير", "خضار", "موبايلات"],
  alex: ["سمك", "آيس كريم", "كافيه", "فطير", "أدوات بحر", "جيلاتي", "صيدلية", "مطعم"],
  haram: ["بردي", "عطور", "بازار", "فندق", "كشري", "هدايا", "صرافة", "مطعم"],
  nile: ["كافتيريا", "ترمس", "فلوكة", "ذرة مشوي", "عصير قصب", "كافيه", "سمك", "ورد"],
  downtown: ["كتب قديمة", "قهوة", "كشري", "سينما", "نظارات", "أقمشة", "صاغة", "أحذية"],
  country: ["علافة", "قهوة", "بقالة", "فاكهة", "أسمدة", "فرن بلدي", "ورشة جرارات", "ألبان"],
  ezba: ["علافة", "بقالة", "ألبان", "فرن بلدي", "مشتل", "خضار", "حدادة", "قهوة"],
  desert: ["كافيه", "مخبوزات", "مشويات", "قهوة", "سوبر ماركت", "حلويات", "كاوتش", "عسل"],
  azhar: ["أقمشة", "عطارة", "قهوة", "كتب", "نحاس", "صاغة", "كشري", "أحذية"],
  salah: ["كافيه", "مشاوي", "بنك", "صيدلية", "معرض سيارات", "سوبر ماركت", "حلويات", "عيادات"],
  airport: ["سوق حرة", "كافيه", "صرافة", "هدايا", "كتب", "عطور", "مطعم", "تأجير سيارات"],
  ring: ["سيراميك", "كاوتش", "مشاوي", "قطع غيار", "موبيليا", "قهوة", "حديد", "معرض"],
  sea: ["عوّامات", "جمبري", "آيس كريم", "مايوهات", "شماسي", "فريسكا", "كافيه", "صيد"],
};

export type FacadeKit = {
  walls: StreetBox[];
  bricks: StreetBox[];
  boxes: StreetBox[];
  rounds: StreetBox[];
  quads: Quad[];
  glass: GlassWall[];
  ads: Array<Quad & { ad: number }>;
  people: StreetPerson[];
  /** Open lots between buildings, for trees. */
  gaps: Array<{ x: number; z: number }>;
};

const PLASTER: Record<Theme, number[]> = {
  hara: [0xe8b98a, 0xf0d9a0, 0xe9dcc0, 0xe3a08a, 0xf3e6cc, 0xd9b98c, 0xf0c49a, 0xc9cfb4],
  corniche: [0xf6f1e4, 0xd5e4ea, 0xf3e2bd, 0xf7ede0, 0xe6d3c4, 0xcfe0da],
  alleys: [0xd8a878, 0xe0c08c, 0xcf9a74, 0xe6cfa6, 0xc99078, 0xd6c49c],
  ninety: [0xf7f8f8, 0xdfe5e9, 0xcfd9e0, 0xeef1f2],
  mehwar: [0xe8cf9f, 0xdcb987, 0xf0dfba, 0xd9a878],
  road9: [0xf3e2b4, 0xefc98a, 0xf7f0da, 0xe8a98a, 0xd3dcc0, 0xf2d0a0],
  shubra: [0xb9a084, 0xa98f72, 0xc4ab88, 0xa48c74, 0xb7a48c, 0xbd9376],
  alex: [0xf7f1e2, 0xf3e7c8, 0xe9ddc4, 0xf8f5ee, 0xdce6ea, 0xf0dcc0],
  haram: [0xe6cfa2, 0xd9bd8c, 0xefe0bf, 0xcfae80, 0xe9d6b4, 0xdcc6a4],
  nile: [0xf0dfc0, 0xe8cfa4, 0xdfe4d8, 0xf3e6cc, 0xe3b893, 0xd4c3a2],
  downtown: [0xefe3c8, 0xe6d5b2, 0xf3ead6, 0xdcc9a4, 0xe9dccb, 0xd8cdb8],
  ezba: [0xc9a67c, 0xd9b98c, 0xb98f62, 0xe6cfa6],
  desert: [0xe8d6b0, 0xf0e6d0, 0xd9c096],
  azhar: [0xe6d5b2, 0xd8bd92, 0xefe3c8, 0xcdb289],
  salah: [0xece0c6, 0xdfd0b0, 0xf3ead6, 0xd6c6a8, 0xe4d9c8],
  airport: [0xf2f3f1, 0xe4e6e4, 0xdfe3e6],
  country: [0xd9b98c, 0xe6cfa6, 0xc9a67c, 0xe9dcc0, 0xbfd0b8],
  ring: [0xd8c4a4, 0xc9b191, 0xe3d3b4, 0xbfa98c, 0xd6b894],
  sea: [0xfafaf5, 0xeef4f6, 0xf6efe0, 0xdcebf1, 0xf3e4cf, 0xffffff],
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

export type Lot = { x: number; z: number; rx: number; rz: number; w: number; d: number };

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

export function buildFacades(samples: StreetSample[], roadHalf: number, theme: Theme, adCount: number, light = false, plan: { setback?: [number, number]; avoid?: Lot[]; only?: ReadonlyArray<{ from: number; to: number }> } = {}): FacadeKit {
  const kit: FacadeKit = { walls: [], bricks: [], boxes: [], rounds: [], quads: [], glass: [], ads: [], people: [], gaps: [] };
  const lots: Lot[] = [...(plan.avoid ?? [])];
  const modern = theme === "ninety" || theme === "mehwar";
  const clear = (x: number, z: number) => {
    let near = Infinity;
    for (const s of samples) near = Math.min(near, Math.hypot(s.x - x, s.z - z));
    return near;
  };
  let n = 0;
  const cx = samples.reduce((sum, point) => sum + point.x, 0) / Math.max(1, samples.length);
  const cz = samples.reduce((sum, point) => sum + point.z, 0) / Math.max(1, samples.length);

  for (const side of [-1, 1] as const) {
    const face = roadHalf + FACE + (plan.setback?.[side < 0 ? 0 : 1] ?? 0);
    const line = samples.map((p) => ({ x: p.x + p.rx * side * face, z: p.z + p.rz * side * face, nx: p.rx * side, nz: p.rz * side }));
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
      // Open country: houses only where there is a village.
      if (plan.only && !plan.only.some((v) => dist > total * v.from && dist < total * v.to)) {
        dist += 2;
        continue;
      }
      const seed = n * 17 + (side > 0 ? 5 : 11);
      const w = modern ? 13 + mix(seed) * 8 : theme === "road9" ? 7.4 + mix(seed) * 2.6 : theme === "downtown" ? 8.2 + mix(seed) * 3 : theme === "ring" ? 10 + mix(seed) * 4 : 5.8 + mix(seed) * 1.7;
      const a = at(dist);
      const b = at(dist + w);
      const chord = Math.hypot(b.x - a.x, b.z - a.z);
      if (chord < w * 0.86) {
        dist += 1.5;
        continue;
      }
      const mid = at(dist + w / 2);
      if (theme === "corniche" || theme === "alex") {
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
      for (const d of modern ? [10, 7, 4.5] : [4.8, 3, 1.4]) {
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
      if (modern && !(theme === "mehwar" && n % 6 !== 4)) raiseGlass(kit, lot, { fx, fz, nx, nz }, theme, seed, n, adCount, light);
      else if (theme === "mehwar") raiseCompound(kit, lot, { fx, fz, nx, nz }, seed, n, light);
      else if (theme === "road9" && n % 5 > 1) raiseVilla(kit, lot, { fx, fz, nx, nz }, seed, n, light);
      else raise(kit, lot, { fx, fz, nx, nz }, theme, seed, n, adCount, light);
      n++;
      run++;
      dist += w;
      if (run % (modern ? 3 : 7) === 0) {
        const gap = at(dist + 1.6);
        kit.gaps.push({ x: gap.x + gap.nx * 0.6, z: gap.z + gap.nz * 0.6 });
        dist += 3.2;
      }
    }
  }

  if (!modern && theme !== "corniche" && theme !== "alex" && theme !== "road9" && theme !== "haram" && theme !== "downtown" && theme !== "nile" && theme !== "sea" && theme !== "country" && theme !== "ring" && theme !== "ezba" && theme !== "desert" && theme !== "azhar" && theme !== "salah") hangBunting(kit, samples, roadHalf);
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
  const floors = theme === "ring" || theme === "salah" ? 5 + Math.floor(mix(seed + 1) * 4) : theme === "country" || theme === "ezba" || theme === "desert" ? 1 + Math.floor(mix(seed + 1) * 2) : theme === "downtown" ? 4 + Math.floor(mix(seed + 1) * (light ? 2 : 4)) : theme === "haram" ? 2 + Math.floor(mix(seed + 1) * 4) : theme === "alex" ? 5 + Math.floor(mix(seed + 1) * (light ? 2 : 5)) : theme === "corniche" ? 4 + Math.floor(mix(seed + 1) * (light ? 2 : 4)) : theme === "alleys" ? 2 + Math.floor(mix(seed + 1) * 3) : theme === "road9" ? 1 + Math.floor(mix(seed + 1) * 3) : theme === "shubra" ? 5 + Math.floor(mix(seed + 1) * (light ? 3 : 5)) : 2 + Math.floor(mix(seed + 1) * 4);
  const height = GROUND + floors * FLOOR + 0.35;
  const brick = theme === "ring" ? n % 3 !== 1 : theme === "desert" || theme === "salah" || theme === "azhar" ? false : theme === "country" || theme === "ezba" ? n % 4 !== 1 : theme === "shubra" ? n % 4 !== 2 : theme !== "corniche" && theme !== "alex" && theme !== "road9" && theme !== "downtown" && n % 5 === 3;
  const wall = pick(PLASTER[theme], seed + 2);
  const shutter = pick(SHUTTERS, seed + 3);
  const shop = n % SHOPS.length;
  const hasAd = adCount > 0 && n % (theme === "road9" ? 8 : 4) === 1 && floors >= 2;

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

  if (theme === "downtown") {
    parisFront(kit, { spot, box }, w, height, floors, n, light);
    return;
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

/** The old downtown look: pilasters, a cornice at every floor, a stone parapet, and a dome on some corners. */
function parisFront(kit: FacadeKit, at: { spot: (r: number, y: number, o: number) => Vec; box: (r: number, y: number, o: number, sx: number, sy: number, sz: number, tint: number) => void }, w: number, height: number, floors: number, n: number, light: boolean) {
  const { spot, box } = at;
  const STONE = 0xf7f0df;
  const tall = height - GROUND - 0.3;
  for (const r of [-0.485, 0.485, ...(w > 9 ? [-0.165, 0.165] : [])]) {
    box(r * w, GROUND + tall / 2 + 0.1, 0.1, 0.3, tall, 0.22, STONE);
    box(r * w, height - 0.35, 0.16, 0.46, 0.34, 0.34, STONE);
    if (!light) box(r * w, GROUND + 0.35, 0.16, 0.42, 0.3, 0.32, STONE);
  }
  for (let floor = 1; floor < floors; floor++) box(0, GROUND + 0.16 + floor * FLOOR, 0.08, w * 0.99, 0.1, 0.24, STONE);
  box(0, height + 0.16, 0.26, w + 0.3, 0.2, 0.7, STONE);
  box(0, height - 0.06, 0.18, w + 0.16, 0.16, 0.5, 0xe2d6bd);
  if (!light) for (let k = 0; k < Math.floor(w / 0.55); k++) box(-w / 2 + 0.28 + k * 0.55, height + 0.5, 0.2, 0.14, 0.5, 0.14, STONE);
  box(0, height + 0.8, 0.2, w, 0.12, 0.24, STONE);
  const domed = n % 5 === 2;
  const r = n % 2 ? -w * 0.3 : w * 0.3;
  const [x, , z] = spot(r, 0, -1.4);
  if (domed) {
    kit.rounds.push({ x, y: height + 1, z, yaw: 0, sx: 2.7, sy: 1.9, sz: 2.7, tint: STONE });
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * (Math.PI / 2);
      kit.rounds.push({ x, y: height + 2 + Math.sin(a) * 1.35, z, yaw: 0, sx: 2.9 * Math.cos(a), sy: 0.3, sz: 2.9 * Math.cos(a), tint: k % 2 ? 0x6f8f86 : 0x7d9c92 });
    }
    kit.rounds.push({ x, y: height + 3.9, z, yaw: 0, sx: 0.14, sy: 1.1, sz: 0.14, tint: 0xc9a24a });
  } else if (n % 3) {
    // A round-topped gable with a clock-like medallion.
    box(0, height + 1.25, 0.12, 2.6, 0.9, 0.3, STONE);
    box(0, height + 1.85, 0.12, 1.7, 0.4, 0.3, STONE);
    box(0, height + 1.3, 0.3, 0.7, 0.5, 0.06, 0xc8ae78);
  }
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

type Front = { fx: number; fz: number; nx: number; nz: number };

/** Drawing helpers in the frame of one building: `r` along the front, `y` up, `o` towards the road. */
function draw(kit: FacadeKit, face: Front) {
  const { fx, fz, nx, nz } = face;
  const rx = -nz;
  const rz = nx;
  const yaw = Math.atan2(-rz, rx);
  const spot = (r: number, y: number, o: number): Vec => [fx + rx * r - nx * o, y, fz + rz * r - nz * o];
  const box = (r: number, y: number, o: number, sx: number, sy: number, sz: number, tint: number) => {
    const [x, yy, z] = spot(r, y, o);
    kit.boxes.push({ x, y: yy, z, yaw, sx, sy, sz, tint });
  };
  const pane = (r0: number, r1: number, y0: number, y1: number, o: number, cell: Cell, tint = 0xffffff) => {
    kit.quads.push({ corners: [spot(r0, y0, o), spot(r1, y0, o), spot(r1, y1, o), spot(r0, y1, o)], cell, tint });
  };
  /** Glass on the front and on both sides, `deep` meters back. */
  const glaze = (r0: number, r1: number, y0: number, y1: number, o: number, deep: number, tint: number) => {
    const tall = (y1 - y0) / 6.2;
    const add = (a: Vec, b: Vec, wide: number) => kit.glass.push({ corners: [a, b, [b[0], y1, b[2]], [a[0], y1, a[2]]], u: wide / 5.2, v: tall, tint });
    add(spot(r0, y0, o), spot(r1, y0, o), r1 - r0);
    add(spot(r0, y0, o - deep), spot(r0, y0, o), deep);
    add(spot(r1, y0, o), spot(r1, y0, o - deep), deep);
  };
  return { spot, box, pane, glaze, yaw };
}

const GLASS_TINTS = [0x8fd0ee, 0x7fc8d8, 0xa9c8ea, 0xbfe3ee, 0x6fb4e2];
const BRONZE_TINTS = [0xe2b77a, 0xd8a468, 0xe9cb98];
const BLOOM = [0xd24a8a, 0xe0762f, 0xc9408a] as const;
const LEAF = 0x4f8a45;

/** Offices, banks and malls: glass over a row of tall shop fronts. */
function raiseGlass(kit: FacadeKit, lot: Lot, face: Front, theme: Theme, seed: number, n: number, adCount: number, light: boolean) {
  const { spot, box, pane, glaze, yaw } = draw(kit, face);
  const w = lot.w;
  const d = lot.d;
  const ground = 3.9;
  const step = 3.1;
  const mall = theme === "mehwar" || n % 4 === 2;
  // Every third block of the Ninety is a real tower.
  const tower = !mall && n % 3 === 0;
  const floors = mall ? 2 : tower ? 8 + Math.floor(mix(seed + 1) * 4) : 3 + Math.floor(mix(seed + 1) * 3);
  const top = ground + floors * step;
  const stone = pick(PLASTER[theme], seed + 2);
  const tint = pick(theme === "mehwar" ? BRONZE_TINTS : GLASS_TINTS, seed + 5);
  const kind = n % 3;
  // New stone is clean, so it goes with the plain boxes and not with the stained plaster.
  kit.boxes.push({ x: lot.x, y: top / 2, z: lot.z, yaw, sx: w - 0.2, sy: top, sz: d - 0.2, tint: stone });
  const units = Math.max(2, Math.round(w / 5.2));
  for (let i = 0; i < units; i++) pane(-w * 0.48 + (w * 0.96 * i) / units + 0.08, -w * 0.48 + (w * 0.96 * (i + 1)) / units - 0.08, 0.12, ground - 0.35, 0.05, { kind: "shop", index: (n * 3 + i) % 8 });
  box(0, ground - 0.1, 0.4, w * 0.98, 0.22, 1.1, 0xf4f1ea);
  if (kind === 0) {
    // A clean glass block with thin steel fins.
    glaze(-w * 0.485, w * 0.485, ground, top, 0.16, d - 0.4, tint);
    const fins = light ? 4 : Math.round(w / 2.4);
    for (let i = 0; i <= fins; i++) box(-w * 0.485 + (w * 0.97 * i) / fins, (ground + top) / 2, 0.3, 0.07, top - ground, 0.28, 0xe9ecee);
  } else if (kind === 1) {
    // Stone floors with ribbon windows.
    for (let f = 0; f < floors; f++) {
      const y = ground + f * step;
      glaze(-w * 0.47, w * 0.47, y + 0.75, y + step - 0.35, 0.1, d - 0.5, tint);
      box(0, y + 0.22, 0.14, w * 0.99, 1, 0.34, stone);
    }
  } else {
    // A white frame around a glass heart, with a lift tower.
    glaze(-w * 0.44, w * 0.3, ground + 0.4, top - 0.7, 0.1, d - 0.6, tint);
    box(-w * 0.465, (ground + top) / 2, 0.3, 0.7, top - ground, 0.9, 0xfaf8f3);
    box(w * 0.33, (ground + top) / 2, 0.3, 0.7, top - ground, 0.9, 0xfaf8f3);
    box(-w * 0.07, top - 0.3, 0.3, w * 0.84, 0.8, 0.9, 0xfaf8f3);
    box(w * 0.42, top / 2 + 0.7, -0.2, w * 0.15, top + 1.4, 1.2, 0x8f7a5c);
  }
  box(0, top + 0.16, 0, w, 0.36, 0.4, 0xf4f1ea);
  // Entrance canopy with two columns.
  box(w * 0.05, 3.15, 1.25, 3.4, 0.16, 1.9, 0x2b2f33);
  for (const r of [-1.45, 1.45]) box(w * 0.05 + r, 1.6, 2, 0.14, 3.1, 0.14, 0xc9ced2);
  for (const r of light ? [-w * 0.4] : [-w * 0.42, w * 0.42, -w * 0.2]) {
    box(r, 0.4, 1, 0.8, 0.6, 0.8, 0xe9e5dc);
    box(r, 0.95, 1, 0.66, 0.7, 0.66, LEAF);
  }
  if (adCount > 0 && n % 3 === 1 && floors >= 2) {
    const half = Math.min(3.4, w * 0.24);
    const y0 = ground + 0.9;
    box(0, y0 + half * 0.5, 0.42, half * 2 + 0.3, half + 0.3, 0.2, 0x15181b);
    kit.ads.push({ corners: [spot(-half, y0, 0.54), spot(half, y0, 0.54), spot(half, y0 + half, 0.54), spot(-half, y0 + half, 0.54)], cell: { kind: "plain" }, tint: 0xffffff, ad: Math.floor(n / 3) % adCount });
  }
  if (tower) {
    // A lit crown and a mast.
    box(0, top + 1.1, -d * 0.3, w * 0.62, 1.9, d * 0.4, 0xe9ecee);
    box(0, top + 2.2, -d * 0.3, w * 0.66, 0.28, d * 0.44, 0x2f8fd0);
    box(0, top + 5, -d * 0.3, 0.16, 5.6, 0.16, 0xb9c0c6);
  }
  for (const [r, size] of [[-w * 0.25, 1.6], [w * 0.1, 1.1], [w * 0.28, 1.4]] as const) box(r, top + 0.75, -2, size, 0.9, 1.2, 0xc3c8cc);
}

/** A walled housing compound: stone wall, hedge, and cream blocks behind. */
function raiseCompound(kit: FacadeKit, lot: Lot, face: Front, seed: number, n: number, light: boolean) {
  const { box, pane, yaw } = draw(kit, face);
  const w = lot.w;
  const gate = n % 5 === 3;
  const stone = 0xd9c39a;
  if (gate) {
    // The way in: two towers, a sign beam, a barrier and a guard room.
    for (const r of [-3.4, 3.4]) {
      box(r, 2.6, -0.2, 1.3, 5.2, 1.3, stone);
      box(r, 5.35, -0.2, 1.7, 0.3, 1.7, 0xf6efdf);
    }
    box(0, 4.5, -0.2, 6, 0.9, 0.6, 0xf6efdf);
    pane(-2.6, 2.6, 4.12, 4.88, 0.12, { kind: "plain" }, 0x7a5a30);
    box(-1.2, 1, 0.3, 4, 0.1, 0.1, 0xd23c2a);
    for (const r of [-2.4, -1.2, 0]) box(r, 1, 0.3, 0.5, 0.11, 0.11, 0xf7f7f4);
    box(2.1, 1.2, -0.4, 1.5, 2.4, 1.5, 0xf1ede4);
  }
  for (const side of [-1, 1]) {
    const from = gate ? 4 : 0;
    const wide = w / 2 - from;
    if (wide < 0.6) continue;
    const mid = side * (from + wide / 2);
    box(mid, 1.05, 0, wide, 2.1, 0.34, stone);
    box(mid, 2.18, 0, wide, 0.16, 0.5, 0xf6efdf);
    box(mid, 2.6, -0.45, wide, 0.9, 0.7, LEAF);
    // Bougainvillea hangs over the wall.
    for (let r = from + 1.4; r < w / 2 - 0.8; r += 3.2) box(side * r, 2.3, 0.1, 1.5, 0.9, 0.55, BLOOM[(n + Math.round(r)) % 3]!);
    box(mid, 0.35, 0.5, wide, 0.5, 0.5, 0x6aa04e);
    for (let r = from + 0.3; r < w / 2; r += 3.2) box(side * r, 1.25, 0.06, 0.5, 2.5, 0.5, 0xe8d8b4);
  }
  // Apartment blocks.
  const wall = pick(PLASTER.mehwar, seed + 2);
  const floors = 3 + Math.floor(mix(seed + 1) * 2);
  const height = floors * 2.9 + 0.8;
  const back = Math.min(4, lot.d * 0.5);
  const half = w * 0.4;
  const depth = lot.d - back;
  const centre = -back - depth / 2;
  const middle = draw(kit, face).spot(0, height / 2, centre);
  kit.boxes.push({ x: middle[0], y: height / 2, z: middle[2], yaw, sx: half * 2, sy: height, sz: depth, tint: wall });
  box(0, height + 0.12, -back + 0.1, half * 2 + 0.4, 0.3, 0.5, 0xf6efdf);
  const cols = light ? 3 : Math.max(3, Math.round((half * 2) / 3));
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
    const r = -half + (half * 2 * (c + 0.5)) / cols;
    const y = 0.7 + f * 2.9;
    const open = (c + f + n) % 2 === 0;
    pane(r - 0.7, r + 0.7, y + (open ? 0 : 0.5), y + 2, -back + 0.03, { kind: open ? "door" : mix(seed + f * 7 + c) > 0.7 ? "lit" : "glass" }, 0xffffff);
    if (open) {
      box(r, y - 0.08, -back + 0.55, 2.1, 0.14, 1.1, 0xf6efdf);
      box(r, y + 0.42, -back + 1.05, 2.1, 0.8, 0.06, 0xe3d3b0);
    }
  }
  box(half * 0.5, height + 0.9, -back - 1, 1.6, 1.4, 1.6, 0xb5583c);
}

/** An old Maadi villa behind a garden fence, with a red tiled roof. */
function raiseVilla(kit: FacadeKit, lot: Lot, face: Front, seed: number, n: number, light: boolean) {
  const { spot, box, pane, yaw } = draw(kit, face);
  const w = lot.w;
  const back = lot.d > 4 ? 1.5 : 0.5;
  const half = w * 0.4;
  const depth = lot.d - back;
  const height = 5.6;
  const wall = pick(PLASTER.road9, seed + 2);
  const middle = spot(0, 0, -back - depth / 2);
  kit.walls.push({ x: middle[0], y: height / 2, z: middle[2], yaw, sx: half * 2, sy: height, sz: depth, tint: wall });
  // Fence, gate posts and the garden.
  for (const side of [-1, 1]) {
    box(side * w * 0.29, 0.4, 0.1, w * 0.38, 0.7, 0.2, 0xe9dcc0);
    for (let k = 0; k < (light ? 4 : 8); k++) box(side * (w * 0.12 + (w * 0.36 * k) / 7), 1.15, 0.1, 0.05, 0.85, 0.05, 0x2f4a3a);
    box(side * w * 0.29, 1.56, 0.1, w * 0.38, 0.06, 0.06, 0x2f4a3a);
    box(side * w * 0.09, 0.95, 0.1, 0.36, 1.9, 0.36, 0xe3d2ae);
    box(side * w * 0.09, 2, 0.1, 0.24, 0.24, 0.24, 0xfff0c8);
    box(side * w * 0.3, 1, -0.55, w * 0.3, 1.1, 0.6, LEAF);
    box(side * w * 0.33, 1.75, -0.5, 0.7, 0.5, 0.5, n % 2 ? 0xc9408a : 0xe0762f);
  }
  const shutter = [0x2f6b4a, 0x3c6f94, 0x7a4a2c][n % 3]!;
  const front = -back + 0.03;
  pane(-0.55, 0.55, 0.3, 2.3, front, { kind: "door" }, 0x6b4426);
  for (const f of [0, 1]) for (const r of [-half * 0.62, half * 0.62, ...(f ? [0] : [])]) pane(r - 0.5, r + 0.5, 0.95 + f * 2.7, 2.35 + f * 2.7, front, { kind: mix(seed + f + r) > 0.5 ? "ajar" : "shutter" }, shutter);
  box(0, 2.72, front + 0.55, 2.6, 0.12, 1.1, 0xf6efdf);
  for (const r of [-1.15, 1.15]) box(r, 1.4, front + 1, 0.18, 2.6, 0.18, 0xf6efdf);
  for (let k = 0; k < 4; k++) pane(-1.3 + k * 0.65, -0.65 + k * 0.65, 2.8, 3.4, front + 1.05, { kind: "rail" }, 0xf6efdf);
  // Tiled roof: four slopes up to a short ridge.
  const e = half + 0.45;
  const near = -back + 0.45;
  const rear = -back - depth - 0.2;
  const ridge = height + 1.7;
  const centre = (near + rear) / 2;
  const cut = Math.min(e * 0.6, depth * 0.45);
  const slope = (a: Vec, b: Vec, c: Vec, f: Vec, tint: number) => kit.quads.push({ corners: [a, b, c, f], cell: { kind: "plain" }, tint });
  slope(spot(-e, height, near), spot(e, height, near), spot(e - cut, ridge, centre), spot(-e + cut, ridge, centre), 0xb5583c);
  slope(spot(-e, height, rear), spot(-e, height, near), spot(-e + cut, ridge, centre), spot(-e + cut, ridge, centre), 0x9c4830);
  slope(spot(e, height, near), spot(e, height, rear), spot(e - cut, ridge, centre), spot(e - cut, ridge, centre), 0x9c4830);
  box(0, height + 0.02, near - 0.05, e * 2, 0.16, 0.16, 0xf6efdf);
}
