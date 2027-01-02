import type { Lot, Theme } from "./facade-kit.ts";
import type { StreetBox } from "./street-kit.ts";
import { GATE_SHARE } from "./giza.ts";
import { CROSS, nearSignal, placeSignals } from "./signals.ts";
import { EXITS, MOUTH, ROAD_NAMES, isLinked, layOpenings, nearOpening, type Opening } from "./junction.ts";
import type { WaterZone } from "./water.ts";
import { KARTA, layAirport } from "./airport.ts";
import { PLANKS, PLANK_HALF, RADARS, TOLLS } from "./wild-roads.ts";
import { VAULT, WALL, layTubes, type Tube } from "./tunnel.ts";

type Knot = { x: number; z: number };
export type Track = { id: string; name: string; detail: string; half: number; theme: Theme; knots: Knot[]; traffic?: string[]; stops?: string[]; /** How many vehicles fill a crowded street. */ jam?: number; /** The part of the map that is water. */ water?: WaterZone; /** Where its stations are, as shares of the lap. */ stations?: number[] };

/** One lane, in meters. A street has four of them, and a big road five. */
export const LANE = 3;
export const STREET = LANE * 2;
export const BIG_ROAD = LANE * 2.5;
/** Seven lanes one way. */
const HIGHWAY = LANE * 3.5;

const loop = (...points: Array<[number, number]>): Knot[] => [...points, points[0]!].map(([x, z]) => ({ x, z }));

/** Four real streets. Each runs clockwise, so the right side is the inside of the loop. */
export const CAIRO_TRACKS: Track[] = [
  {
    id: "ninety",
    name: "شارع التسعين",
    detail: "التجمع الخامس",
    half: BIG_ROAD,
    theme: "ninety",
    stops: ["الجامعة", "البنوك", "المول", "المستشفى", "النافورة", "النادي", "القنصلية", "البوابة"],
    traffic: ["car-city", "car-taxi", "car-muscle", "scoot-pink"],
    knots: loop([0, 60], [0, 0], [0, -70], [0, -140], [0, -210], [14, -247], [52, -264], [90, -247], [104, -210], [104, -140], [104, -70], [104, 0], [104, 60], [90, 97], [52, 114], [14, 97]),
  },
  {
    id: "mehwar",
    name: "محور الشيخ زايد",
    detail: "تحت المونوريل",
    half: BIG_ROAD,
    theme: "mehwar",
    stops: ["المونوريل", "الهايبر", "الكمباوند", "كوبري المشاة", "المول", "النادي", "البوابة", "جهينة"],
    traffic: ["car-city", "car-muscle", "car-taxi", "car-city"],
    knots: loop([0, 80], [0, 0], [-8, -80], [-4, -160], [10, -240], [42, -286], [90, -302], [138, -286], [164, -240], [168, -160], [160, -80], [162, 0], [158, 80], [134, 126], [84, 144], [28, 126]),
  },
  {
    id: "road9",
    name: "شارع ٩",
    detail: "المعادي جنب المترو",
    half: STREET,
    theme: "road9",
    stops: ["المحطة", "المكتبة", "الكافيهات", "الفيلات", "المخبز", "الثكنات", "المزلقان", "الجنينة"],
    traffic: ["car-taxi", "bike-hara", "car-city", "scoot-classic"],
    knots: loop([0, 50], [0, 0], [2, -50], [0, -100], [-2, -150], [10, -180], [40, -192], [70, -180], [82, -150], [80, -100], [82, -50], [82, 0], [80, 50], [68, 82], [40, 94], [12, 82]),
  },
  {
    id: "shubra",
    name: "الشارع الجديد",
    detail: "شبرا الخيمة",
    half: STREET,
    theme: "shubra",
    stops: ["الموقف", "الدائري", "السوق", "المصنع", "قطع الغيار", "الكشري", "المترو", "عرابي"],
    traffic: ["tuk-balad", "moto-work", "tuk-race", "car-taxi"],
    knots: loop([0, 40], [0, -10], [4, -60], [0, -110], [8, -150], [38, -174], [76, -168], [106, -178], [136, -160], [146, -120], [138, -70], [144, -20], [140, 30], [122, 64], [84, 68], [46, 76], [14, 68]),
  },
];

CAIRO_TRACKS.push({
  id: "alex-corniche",
  theme: "alex",
  name: "كورنيش إسكندرية",
  detail: "بحر وستانلي",
  half: BIG_ROAD,
  stops: ["بحري", "محطة الرمل", "الشاطبي", "الإبراهيمية", "ستانلي", "سيدي جابر", "سان ستيفانو", "المنتزه"],
  traffic: ["car-taxi", "car-city", "scoot-classic", "bike-hara"],
  knots: loop([0, 0], [65, -18], [155, -26], [250, -10], [335, 28], [380, 95], [345, 158], [245, 175], [120, 155], [20, 102], [-18, 45]),
});

CAIRO_TRACKS.push({
  id: "haram",
  theme: "haram",
  name: "شارع الهرم",
  detail: "آخره الأهرامات",
  half: BIG_ROAD,
  stops: ["الجيزة", "المساحة", "نصر الدين", "الطالبية", "المريوطية", "المتحف", "أبو الهول", "الأهرامات"],
  traffic: ["car-taxi", "car-city", "tuk-balad", "moto-work"],
  // Two long straights. The Pyramids stand past the top end, so they grow all the way there.
  knots: loop([0, 60], [0, 0], [3, -75], [3, -150], [0, -225], [-3, -300], [0, -375], [14, -412], [52, -430], [90, -412], [104, -375], [107, -300], [104, -225], [101, -150], [101, -75], [104, 0], [104, 60], [90, 97], [52, 114], [14, 97]),
});

export type Spot = { x: number; z: number; tx: number; tz: number; rx: number; rz: number; yaw: number };
type Band = { from: number; to: number; y: number; color: number; /** Shines like water. */ wet?: boolean; /** Height of the far edge, for a bank. */ yTo?: number; rough?: number };
type Tree = { x: number; z: number; kind: "palm" | "ficus" | "willow"; size: number };
type Board = { lines: string[]; x: number; y: number; z: number; yaw: number; w: number; h: number; bg: string; ink: string; twoSided?: boolean };
type Mover = { kind: "monorail" | "metro" | "cars" | "bridge"; offset: number; y: number; speed: number; count: number; s?: number };
type Parked = { id: string; x: number; z: number; yaw: number };

CAIRO_TRACKS.push(
  {
    id: "nile",
    theme: "nile",
    name: "طريق النيل",
    detail: "انزل الميه وعدّي عايم",
    half: STREET,
    stops: ["المعدّية", "الكورنيش", "الجزيرة", "البرج", "النادي", "الأوبرا", "المرسى", "الكافتيريا"],
    traffic: ["tuk-balad", "car-taxi", "car-city", "moto-work"],
    // Both long sides cross the river: out to the island, and back.
    water: { kind: "river", from: -188, to: -88 },
    knots: loop([0, 20], [0, -40], [0, -100], [0, -160], [0, -220], [0, -274], [14, -311], [54, -328], [94, -311], [108, -274], [108, -220], [108, -160], [108, -100], [108, -40], [108, 20], [94, 57], [54, 74], [14, 57]),
  },
  {
    id: "sea",
    theme: "sea",
    name: "طريق البحر",
    detail: "لفّة كاملة جوه البحر",
    half: STREET,
    stops: ["الشاطئ", "الشاليهات", "الفنار", "المرسى", "السمك", "الكافتيريا", "الممشى", "البوابة"],
    traffic: ["car-taxi", "car-city", "scoot-classic", "tuk-balad"],
    water: { kind: "sea", from: -900, to: -72 },
    knots: loop([0, 60], [0, 0], [0, -60], [-4, -120], [12, -176], [54, -208], [108, -208], [150, -176], [166, -120], [162, -60], [162, 0], [162, 60], [146, 98], [106, 116], [56, 116], [16, 98]),
  },
);

CAIRO_TRACKS.push({
  id: "downtown",
  theme: "downtown",
  name: "وسط البلد",
  detail: "باب اللوق والعتبة بإشاراتها",
  half: BIG_ROAD,
  stops: ["باب اللوق", "ميدان الفلكي", "طلعت حرب", "القهوة", "الأوبرا", "العتبة", "سور الكتب", "الموسكي"],
  traffic: ["car-taxi", "car-city", "suv-white", "scoot-classic", "car-muscle", "car-taxi", "suv-black", "moto-work", "car-city", "suv-red"],
  jam: 15,
  // Up through Bab El-Louq and downtown, round by the Opera to Ataba, and back.
  knots: loop([0, 70], [0, 0], [0, -80], [0, -160], [16, -205], [60, -226], [130, -226], [200, -226], [244, -205], [260, -160], [260, -100], [240, -55], [200, -38], [150, -30], [112, -8], [100, 40], [100, 90], [86, 127], [50, 144], [14, 127]),
});

CAIRO_TRACKS.push({
  id: "country",
  theme: "country",
  name: "الطريق الزراعي",
  detail: "غيطان وترعة · رحلات لحد ٨٠٠ متر",
  // Dirt on both sides of the asphalt.
  half: BIG_ROAD,
  stops: ["الموقف", "القهوة", "قليوب", "الكوبري", "قها", "العزبة", "طوخ", "بنها"],
  traffic: ["tractor", "pickup-fruit", "micro-line", "car-taxi", "pickup-fruit", "micro-line", "moto-work", "car-city"],
  // Two straights of more than five hundred meters, with fields between them and the canal outside.
  knots: loop([0, 260], [0, 180], [0, 100], [2, 20], [-3, -60], [-2, -140], [3, -220], [2, -300], [16, -345], [75, -372], [134, -345], [148, -300], [147, -220], [152, -140], [150, -60], [147, 20], [150, 100], [149, 180], [150, 260], [134, 305], [75, 332], [16, 305]),
});

/** An oval of four kilometers, driven the other way round, so the towns and their exits are on the right, outside it. */
CAIRO_TRACKS.push({
  id: "ring",
  theme: "ring",
  name: "الطريق الدائري",
  detail: "٧ حارات | ٤٠٠٠ متر | ٦ نزلات",
  half: HIGHWAY,
  stops: ["الشيخ زايد", "المريوطية", "الهرم", "المنيب", "المعادي", "التجمع", "السلام", "شبرا"],
  traffic: ["car-city", "micro-line", "car-taxi", "suv-white", "pickup-fruit", "car-muscle", "micro-line", "suv-black", "car-city", "car-taxi"],
  knots: loop(...Array.from({ length: 56 }, (_, i): [number, number] => {
    const turn = (i / 56) * Math.PI * 2;
    return [Math.round(Math.cos(turn) * 7010) / 10, Math.round(-Math.sin(turn) * 5680) / 10];
  })),
});

/** A dirt track between the farm road and the Nile, with the canal on its left all the way. */
CAIRO_TRACKS.push({
  id: "ezba",
  theme: "ezba",
  name: "جسر الترعة",
  detail: "مدق العزبة | من الزراعي للنيل",
  half: 4,
  stops: ["العزبة", "الساقية", "الكوبري", "المشتل", "المدرسة", "السوق", "الغيط", "المعدّية"],
  traffic: ["tuk-balad", "moto-work", "pickup-fruit"],
  stations: [0.335, 0.84],
  knots: loop([0, 250], [-2, 170], [3, 90], [-3, 10], [3, -70], [-2, -150], [2, -230], [0, -290], [20, -336], [76, -360], [132, -336], [152, -290], [149, -210], [154, -130], [149, -50], [154, 30], [149, 110], [153, 190], [150, 250], [132, 296], [76, 318], [20, 296]),
});

/** Six lanes between sand and sky, out to Alexandria and back. */
CAIRO_TRACKS.push({
  id: "desert",
  theme: "desert",
  name: "الطريق الصحراوي",
  detail: "من الشيخ زايد لإسكندرية | بوابات ورادار",
  half: LANE * 3,
  stops: ["البوابة", "السادات", "الرست هاوس", "النطرون", "المزرعة", "العامرية", "الاستراحة", "زايد"],
  traffic: ["truck", "car-city", "micro-line", "suv-white", "car-taxi", "truck", "car-muscle", "suv-black"],
  stations: [0.17, 0.4, 0.66, 0.9],
  knots: loop([0, 560], [0, 440], [5, 320], [0, 200], [-6, 80], [0, -40], [6, -160], [0, -280], [-5, -400], [0, -520], [26, -586], [95, -618], [164, -586], [190, -520], [194, -400], [190, -280], [184, -160], [190, -40], [195, 80], [190, 200], [185, 320], [190, 440], [190, 560], [164, 626], [95, 658], [26, 626]),
});

/** Two tubes side by side, one each way, and a short open road between them at both ends. */
CAIRO_TRACKS.push({
  id: "azhar",
  theme: "azhar",
  name: "نفق الأزهر",
  detail: "٣٥٠ متر | من وسط البلد لصلاح سالم",
  half: STREET,
  stops: ["العتبة", "الأوبرا", "الموسكي", "البوابة", "الدراسة", "الحسين", "القلعة", "الأزهر"],
  traffic: ["car-taxi", "car-city", "suv-white", "car-muscle", "scoot-classic", "car-city"],
  stations: [0.506],
  knots: loop([0, 220], [0, 110], [0, 0], [0, -110], [0, -220], [10, -245], [35, -256], [60, -245], [70, -220], [70, -110], [70, 0], [70, 110], [70, 220], [60, 245], [35, 256], [10, 245]),
});

CAIRO_TRACKS.push({
  id: "salah",
  theme: "salah",
  name: "شارع صلاح سالم",
  detail: "القلعة وحديقة الأزهر | لحد التجمع",
  half: BIG_ROAD,
  stops: ["النفق", "القلعة", "الأزهر", "الدراسة", "العباسية", "الاستاد", "مدينة نصر", "المطار"],
  traffic: ["car-taxi", "car-city", "suv-white", "micro-line", "car-muscle", "car-city", "suv-black", "car-taxi"],
  knots: loop([0, 240], [0, 160], [4, 80], [0, 0], [-4, -80], [0, -160], [0, -240], [20, -292], [75, -314], [130, -292], [150, -240], [150, -160], [146, -80], [150, 0], [154, 80], [150, 160], [150, 240], [130, 292], [75, 314], [20, 292]),
});

/** One way round the terminal, behind a gate with a card. */
CAIRO_TRACKS.push({
  id: "airport",
  theme: "airport",
  name: "مطار القاهرة",
  detail: "بوابة الكارتة | صالة السفر والوصول",
  half: BIG_ROAD,
  stops: ["البوابة", "صالة السفر", "الترانزيت", "المسلة", "صالة الوصول", "الباركينج", "الخروج", "صلاح سالم"],
  traffic: ["car-taxi", "car-city", "suv-black", "micro-line", "car-taxi", "suv-white", "car-muscle", "car-taxi"],
  stations: [0.31],
  knots: loop([0, 240], [0, 160], [0, 80], [0, 0], [0, -80], [0, -160], [0, -240], [20, -292], [75, -314], [130, -292], [150, -240], [150, -160], [150, -80], [150, 0], [150, 80], [150, 160], [150, 240], [130, 292], [75, 314], [20, 292]),
});

export type StreetPlan = {
  /** How far the buildings stand back on the left and on the right, past the usual sidewalk. */
  setback: [number, number];
  /** When set, buildings stand only inside these shares of the lap. */
  only?: ReadonlyArray<{ from: number; to: number }>;
  avoid: Lot[];
  bands: Band[];
  dashes: number[];
  boxes: StreetBox[];
  rounds: StreetBox[];
  trees: Tree[];
  boards: Board[];
  /** Big advertising panels. The game hangs its own ads on them. */
  billboards: Array<Omit<Board, "lines" | "bg" | "ink">>;
  movers: Mover[];
  parked: Parked[];
  wires: Array<{ a: [number, number, number]; b: [number, number, number] }>;
  /** People on the left sidewalk, on the right, and the most that may stand around. */
  crowd: { left: boolean; cap: number };
  lampTall: boolean;
  /** Traffic lights, in meters along the street. */
  signals: number[];
  /** Where this road meets the others. */
  openings: Opening[];
  /** A stretch over water, where nobody can stop. */
  bridge?: { from: number; to: number };
  /** When set, people, carts and stands keep to these places. */
  busy?: ReadonlyArray<{ from: number; to: number }>;
  cartGap: number;
  /** No curbs, no lines and no lamps: a road outside the city, and how far its land reaches on the right. */
  wild?: { land: number };
  /** Reeds standing in the water: height and lean are made from the place. */
  reeds?: Array<{ x: number; y: number; z: number; size: number }>;
  mounds?: Array<{ x: number; z: number; wide: number; high: number; tint: number }>;
  /** Closed stretches under a vault, where nobody can stop. */
  tubes?: Tube[];
  /** Where the Citadel stands. */
  citadel?: { x: number; z: number; yaw: number };
  /** The two gates of the airport, in meters along the road: in and out. */
  gates?: readonly [number, number];
  mills?: Array<{ x: number; z: number; yaw: number; high: number }>;
};

/** Where the brick villages stand on the country road, as shares of the lap. */
export const VILLAGES = [{ from: 0.215, to: 0.285 }, { from: 0.69, to: 0.77 }] as const;

/** Where the brick blocks come close to the ring road. */
const RING_TOWNS = [{ from: 0.055, to: 0.15 }, { from: 0.345, to: 0.43 }, { from: 0.49, to: 0.58 }, { from: 0.65, to: 0.74 }, { from: 0.8, to: 0.85 }] as const;

const CONCRETE = 0xc9c5bc;
const GRASS = 0x5f9a4a;
const ASPHALT = 0x55575b;
const PAVING = 0xd9d2c4;

function wobble(index: number) {
  let a = Math.imul(index + 7, 0x9e3779b1);
  a = Math.imul(a ^ (a >>> 15), 1 | a);
  return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
}

/** Everything that stands along a street besides its buildings. Pure data, the engine draws it. */
export function planStreet(theme: Theme, half: number, length: number, at: (s: number) => Spot, taken: (s: number) => boolean = () => false): StreetPlan {
  const plan: StreetPlan = {
    setback: [0, 0], avoid: [], bands: [], dashes: [], boxes: [], rounds: [], trees: [], boards: [], billboards: [], movers: [], parked: [], wires: [],
    crowd: { left: true, cap: 180 }, lampTall: false, cartGap: 56, signals: [], openings: [],
  };
  const point = (s: number, off: number, along = 0) => {
    const p = at(s);
    return { x: p.x + p.rx * off + p.tx * along, z: p.z + p.rz * off + p.tz * along, yaw: p.yaw, p };
  };
  // Sizes: across the road, up, and along the road.
  const box = (s: number, off: number, y: number, across: number, up: number, along: number, tint: number, turn = 0, slide = 0) => {
    const { x, z, yaw } = point(s, off, slide);
    plan.boxes.push({ x, y, z, yaw: yaw + turn, sx: across, sy: up, sz: along, tint });
  };
  const post = (s: number, off: number, y: number, wide: number, up: number, tint: number, slide = 0) => {
    const { x, z } = point(s, off, slide);
    plan.rounds.push({ x, y, z, yaw: 0, sx: wide, sy: up, sz: wide, tint });
  };
  const tree = (s: number, off: number, kind: Tree["kind"], size: number, slide = 0) => {
    const { x, z } = point(s, off, slide);
    plan.trees.push({ x, z, kind, size });
  };
  const board = (s: number, off: number, y: number, w: number, h: number, lines: string[], bg: string, ink: string, turn = 0, twoSided = false) => {
    const { x, z, yaw } = point(s, off);
    plan.boards.push({ lines, x, y, z, yaw: yaw + turn, w, h, bg, ink, twoSided });
  };
  const every = (gap: number, start: number, run: (s: number, i: number) => void) => {
    const count = Math.max(1, Math.round((length - start) / gap));
    for (let i = 0; i < count; i++) run(start + (i * (length - start)) / count, i);
  };
  /** A steel frame over the road with green direction signs. */
  const gantry = (s: number, signs: string[][]) => {
    for (const side of [-1, 1]) box(s, side * (half + 0.7), 3.4, 0.34, 6.8, 0.34, 0x8f959b);
    for (const y of [5.6, 6.7]) box(s, 0, y, half * 2 + 1.7, 0.2, 0.2, 0x9aa0a6);
    const wide = (half * 2 - 1) / signs.length;
    signs.forEach((lines, i) => {
      const off = -half + 0.5 + wide * (i + 0.5);
      board(s, off, 6.1, wide - 0.5, 1.9, lines, "#0b6b45", "#ffffff");
    });
  };
  const nameplate = (s: number, lines: string[], off = half + 0.75) => {
    post(s, off, 1.35, 0.09, 2.7, 0x565c62);
    board(s, off, 2.6, 1.9, 0.72, lines, "#123f7a", "#ffffff", 0, true);
  };
  /** The other direction of a divided road: planted middle, its own asphalt, and a far sidewalk. */
  const otherWay = (middle: number, road: number, green: number) => {
    const a = -half;
    plan.bands.push(
      { from: a - 0.25, to: a - middle, y: 0.14, color: green },
      { from: a, to: a - 0.28, y: 0.2, color: 0xe8e4da },
      { from: a - middle, to: a - middle - 0.28, y: 0.2, color: 0xe8e4da },
      { from: a - middle - 0.28, to: a - middle - road, y: 0.05, color: ASPHALT },
      { from: a - middle - road, to: a - middle - road - 2.8, y: 0.12, color: PAVING },
    );
    plan.dashes.push(a - middle - road * 0.35, a - middle - road * 0.67);
    plan.movers.push({ kind: "cars", offset: a - middle - road * 0.2, y: 0, speed: -11, count: 7 }, { kind: "cars", offset: a - middle - road * 0.78, y: 0, speed: -8, count: 6 });
    plan.setback[0] = middle + road;
    plan.crowd.left = false;
  };

  const road = theme === "alex" ? "alex-corniche" : theme;
  if (isLinked(road)) {
    // A side road on one hand or on both, and signs that say where each one goes.
    plan.openings = layOpenings(road, length, (m) => at(m).yaw, taken);
    for (const { s, left, right } of plan.openings) {
      for (const [side, to] of [[-1, left], [1, right]] as const) {
        if (!to) continue;
        // There is little room between the two sides of the narrow streets.
        const long = left && right ? 42 : theme === "road9" ? 24 : 36;
        plan.avoid.push(lotAt(point(s, side * (half + long / 2)), long, MOUTH * 2 + 1.6));
        box(s, side * (half + long / 2), 0.09, long, 0.17, MOUTH * 2, ASPHALT);
        for (const edge of [-1, 1]) {
          box(s, side * (half + long / 2 + 1), 0.16, long - 2, 0.26, 0.3, 0xe8e4da, 0, edge * (MOUTH + 0.15));
          for (let k = 0; k < 4; k++) post(s, side * (half + 2.6 + k * 4.5), 0.5, 0.14, 1, k % 2 ? 0xf4f4f0 : 0xd23c2a, edge * (MOUTH + 0.5));
        }
        for (let k = 0; k < Math.floor((long - 2) / 4.6); k++) box(s, side * (half + 2.5 + k * 4.6), 0.18, 2.2, 0.02, 0.16, 0xf4f4f0);
        // The name of the next road stands over its mouth.
        for (const edge of [-1, 1]) box(s, side * (half + 14), 3.2, 0.3, 6.4, 0.3, 0x8f959b, 0, edge * (MOUTH + 0.6));
        box(s, side * (half + 14), 6.3, 0.2, 0.2, MOUTH * 2 + 1.4, 0x9aa0a6);
        const p = point(s, side * (half + 13.8));
        plan.boards.push({ lines: [ROAD_NAMES[to]], x: p.x, y: 5.5, z: p.z, yaw: p.yaw - (side * Math.PI) / 2, w: 8.4, h: 1.5, bg: "#123f7a", ink: "#ffffff" });
        if (!taken(s - 13) && theme !== "ring") for (const k of [-1, 1]) tree(s + k * 11, side * (half + 1.8), "palm", 1);
      }
      // Under the vault there is no room for a frame: the sign hangs on the portal.
      if (theme === "azhar") continue;
      if (left && right) gantry(s - 34, [[`${ROAD_NAMES[left]} ←`], [`↑ ${ROAD_NAMES[road]}`], [`→ ${ROAD_NAMES[right]}`]]);
      else if (right) gantry(s - 34, [[`↑ ${ROAD_NAMES[road]}`], [`→ ${ROAD_NAMES[right]}`]]);
    }
  }
  const cross = (s: number) => nearOpening(s, plan.openings, length);

  /** Painted curbs, one color after another, the way each district paints its own. */
  const curbs = (...paint: number[]) => {
    for (let s = 0, i = 0; s < length - 1; s += 3, i++) for (const side of [-1, 1]) {
      if (plan.openings.some((item) => (side > 0 ? item.right : item.left) && Math.abs(s + 1.5 - item.s) < MOUTH + 1.6)) continue;
      box(s + 1.5, side * (half + 0.13), 0.1, 0.24, 0.22, 3.04, paint[i % paint.length]!);
    }
  };

  const bent = (s: number, reach = 20) => {
    const a = at(s - reach).yaw - at(s + reach).yaw;
    return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > 0.14;
  };
  const buffalo = (s: number, off: number, y: number, turn: number) => {
    box(s, off, y + 0.3, 0.62, 0.62, 1.5, 0x3a3230, turn);
    box(s, off, y + 0.55, 0.36, 0.36, 0.5, 0x332b2a, turn, -1);
    for (const a of [-0.3, 0.3]) box(s, off + a, y + 0.78, 0.34, 0.07, 0.1, 0x1f1a19, turn + a, -0.95);
  };

  if (theme === "ezba") {
    const MUDDY = 0x4f3d28;
    const WATER = -0.35;
    plan.wild = { land: 64 };
    plan.crowd = { left: false, cap: 34 };
    plan.setback = [15, 5];
    plan.only = [{ from: 0.275, to: 0.322 }, { from: 0.362, to: 0.42 }, { from: 0.9, to: 0.95 }];
    plan.bands.push(
      { from: -half + 1.3, to: -half - 0.9, y: 0.066, color: MUDDY, rough: 0.35 },
      { from: -half - 0.88, to: -half - 1.7, y: 0.06, yTo: WATER - 0.05, color: 0x5f4a30, rough: 0.45 },
      { from: -half - 1.5, to: -half - 11.4, y: WATER, color: 0x2c6a72, wet: true },
      { from: -half - 11.2, to: -half - 12.4, y: WATER - 0.05, yTo: 0.04, color: 0x6a5236 },
      { from: -half - 12.4, to: -half - 90, y: 0.03, color: 0x6b9a42 },
      { from: half - 0.7, to: half + 0.3, y: 0.07, color: 0x7d9148 },
      { from: half + 2.5, to: half + 5, y: 0.07, color: 0x6b9a42 },
    );
    const planks = (s: number, more = 0) => PLANKS.some((share) => Math.abs(s - length * share) < PLANK_HALF + more);
    for (const share of PLANKS) {
      const s = length * share;
      for (let k = -8; k < 8; k++) box(s, 0, 0.06, half * 2 + 1.5, 0.13, 0.44, [0x8a5f38, 0x9c6e43, 0x7a5230][(k + 8) % 3]!, 0, (k + 0.5) * 0.5);
      for (const side of [-1, 1]) {
        for (const y of [0.5, 0.95]) box(s, side * (half + 0.55), y, 0.12, 0.12, PLANK_HALF * 2, 0x7a5230);
        for (const slide of [-3.8, -1.3, 1.3, 3.8]) post(s, side * (half + 0.55), 0.5, 0.16, 1.15, 0x63421f, slide);
      }
      // The little stream it goes over, out of the fields and into the canal.
      box(s, half + 26, 0.05, 46, 0.1, 4.6, 0x2c6a72);
      for (const edge of [-2.7, 2.7]) box(s, half + 26, 0.1, 46, 0.14, 0.9, 0x5f8f3a, 0, edge);
      plan.avoid.push(lotAt(point(s, half + 26), 46, 8));
    }
    // Reeds in thick rows, with openings where the water shows, and willows behind the far bank.
    plan.reeds = [];
    for (let s = 0, i = 0; s < length - 1; s += 0.62, i++) {
      if (planks(s, 1)) continue;
      const open = Math.sin(s * 0.055) + wobble(Math.floor(s / 9)) * 0.9;
      if (open > 0.1) for (let k = 0; k < 2; k++) {
        const p = point(s, -half - 1.75 - wobble(i * 2 + k) * 1.3, wobble(i + k * 7) * 0.5);
        plan.reeds.push({ x: p.x, y: WATER, z: p.z, size: 1.5 + wobble(i * 3 + k) * 1.1 });
      }
      if (i % 2) {
        const p = point(s, -half - 10.2 - wobble(i + 90) * 1.1);
        plan.reeds.push({ x: p.x, y: WATER, z: p.z, size: 1.7 + wobble(i * 5) * 1.1 });
      }
    }
    every(12, 5, (s, i) => {
      if (!planks(s, 3)) tree(s, -half - 14 - wobble(i) * 2, i % 4 === 3 ? "palm" : "willow", 1 + wobble(i) * 0.4);
      if (i % 2 && !taken(s) && !cross(s) && !planks(s, 4)) tree(s, half + 4.4, i % 4 === 1 ? "palm" : "willow", 0.85 + wobble(i + 30) * 0.3);
    });
    // A buffalo cooling down between the reeds, and ducks.
    for (const share of [0.07, 0.19, 0.39, 0.55, 0.74, 0.93]) buffalo(length * share, -half - 5.4, WATER - 0.22, 0.5 + share);
    every(58, 24, (s, i) => {
      for (let k = 0; k < 4; k++) {
        const off = -half - 4.6 - wobble(i * 4 + k) * 3.4;
        const white = k % 3 ? 0xf3f0e6 : 0x6e5a40;
        box(s, off, WATER + 0.09, 0.2, 0.18, 0.36, white, 0.4, k * 0.9);
        box(s, off, WATER + 0.27, 0.1, 0.22, 0.1, k % 3 ? 0xf3f0e6 : 0x2f6b3a, 0.4, k * 0.9 - 0.2);
        box(s, off, WATER + 0.29, 0.06, 0.04, 0.12, 0xe8902a, 0.4, k * 0.9 - 0.3);
      }
    });
    every(31, 12, (s, i) => {
      if (bent(s) || planks(s, 20) || cross(s) || plan.openings.some((item) => Math.abs(s - item.s) < 26)) return;
      if (plan.only!.some((v) => s > length * v.from - 18 && s < length * v.to + 18)) return;
      for (const [near, deep] of [[half + 8, 24], [half + 34, 22]] as const) {
        const kind = Math.floor(wobble(i * 5 + near) * 3);
        const mid = near + deep / 2;
        box(s, mid, 0.05, deep, 0.16, 28.6, [0x5faa3c, 0x6b5a34, 0x6e5238][kind]!);
        for (let k = 0; k < 8; k++) {
          const off = near + 1.2 + k * ((deep - 2) / 7.4);
          if (kind === 0) box(s, off, 0.2, 0.9, 0.2, 27, k % 2 ? 0x74bf4a : 0x66b040);
          if (kind === 1) box(s, off, 0.95, 0.6, 1.7, 26.4 - (k % 3), k % 2 ? 0x4f8f2f : 0x5c9c38);
          if (kind === 2) box(s, off, 0.18, 0.7, 0.22, 27, k % 2 ? 0x7d6044 : 0x5fa23e);
        }
      }
    });
    const sign = (s: number, lines: string[], off = half + 3.1) => {
      for (const a of [-0.8, 0.8]) post(s, off + a, 0.85, 0.1, 1.7, 0x63421f);
      board(s, off, 1.75, 2.2, 0.95, lines, "#6b4523", "#fff3d6", 0, true);
    };
    sign(length * 0.06, ["جسر الترعة", "هدّي السرعة"]);
    sign(length * (PLANKS[0] - 0.024), ["كوبري خشب", "حمولة خفيفة"]);
    sign(length * (PLANKS[1] - 0.024), ["كوبري خشب", "حمولة خفيفة"]);
    sign(length * 0.3, ["العزبة ترحب بكم"]);
    sign(length * 0.615, ["طريق النيل", "قدامك على اليمين"]);
    sign(length * 0.72, ["وصلة الزراعي", "٥٠٠ متر"]);
  }

  if (theme === "azhar") {
    plan.tubes = layTubes(length);
    plan.crowd = { left: false, cap: 0 };
    plan.busy = [];
    const ends = plan.tubes.map((tube, i) => ({ from: tube.to, to: i ? length + plan.tubes![0]!.from : plan.tubes![1]!.from }));
    plan.only = ends.flatMap(({ from, to }) => (to > length ? [{ from: (from + 12) / length, to: 1 }, { from: 0, to: (to - length - 12) / length }] : [{ from: (from + 12) / length, to: (to - 12) / length }]));
    plan.tubes.forEach((tube, i) => {
      // The old city goes on above the portals.
      for (const [s, into, lines] of [[tube.from, 1, ["نفق الأزهر", i ? "وسط البلد" : "صلاح سالم | ٣٥٠ متر"]], [tube.to, -1, null]] as const) {
        for (let k = -2; k <= 2; k++) {
          const up = 7 + wobble(k + i * 9 + s) * 6;
          const tint = [0xe6d5b2, 0xd8bd92, 0xefe3c8, 0xcdb289][(k + 2 + i) % 4]!;
          box(s, k * 7.4, 9.6 + up / 2, 7, up, 11, tint, 0, into * 8);
          for (let f = 0; f < Math.floor(up / 2.4); f++) for (const a of [-1.8, 1.8]) box(s, k * 7.4 + a, 11 + f * 2.4, 1.1, 1.3, 0.12, (f + k) % 3 ? 0x4b5a63 : 0xf0d9a0, 0, into * 2.45);
        }
        if (lines) board(s - 1.35, 0, VAULT + 1.7, 13, 2.5, [...lines], "#0b6b45", "#ffffff");
        const h = half + WALL + 1.6;
        for (const side of [-1, 1]) for (const y of [0.35, 0.95, 1.55]) box(s, side * h, y, 1, 0.3, 0.2, y === 0.95 ? 0x17181b : 0xf0c014, 0, -into * 0.12);
      }
      // What the driver is told before he goes in.
      const sign = (s: number, words: string[], bg: string) => {
        for (const a of [-0.9, 0.9]) post(s, half + 2.1 + a, 1.6, 0.1, 3.2, 0x8f959b);
        board(s, half + 2.1, 3, 2.5, 1.3, words, bg, "#ffffff", 0, true);
      };
      sign(tube.from - 6, ["ولّع النور", "ممنوع الوقوف"], "#a8281e");
      plan.avoid.push(lotAt(point(tube.from, 0), 46, 26), lotAt(point(tube.to, 0), 46, 26));
    });
    every(16, 7, (s, i) => {
      if (taken(s) || cross(s) || !plan.only!.some((part) => s > length * part.from && s < length * part.to)) return;
      tree(s, (i % 2 ? 1 : -1) * (half + 1.9), i % 3 ? "ficus" : "palm", 0.95 + wobble(i) * 0.25);
    });
  }

  if (theme === "salah") {
    otherWay(4.4, 9.6, GRASS);
    curbs(0xf7f7f4, 0x1c2024);
    plan.lampTall = true;
    plan.cartGap = 112;
    plan.crowd.cap = 80;
    const far = -half - 14;
    every(14, 5, (s, i) => {
      tree(s, -half - 2.2, "palm", 1 + wobble(i) * 0.25);
      if (!taken(s) && !cross(s) && i % 2) tree(s, half + 1.9, i % 4 === 1 ? "ficus" : "palm", 0.9);
    });
    // The old wall of the city on the left, with a tower every now and then.
    const wall = (from: number, to: number) => {
      for (let s = from; s < to; s += 5) {
        box(s, far - 6, 2.9, 1.7, 5.8, 5.1, [0xcfae78, 0xd8bb88, 0xc7a570][Math.round(s / 5) % 3]!);
        for (const slide of [-1.6, 0, 1.6]) box(s, far - 6, 6.2, 1.7, 0.8, 0.9, 0xd8bb88, 0, slide);
      }
      for (let s = from + 4; s < to; s += 38) {
        post(s, far - 6, 3.9, 5.2, 7.8, 0xcba972);
        post(s, far - 6, 8, 5.7, 0.6, 0xdcc08e);
      }
      plan.avoid.push(...Array.from({ length: Math.ceil((to - from) / 20) }, (_, i) => lotAt(point(from + 10 + i * 20, far - 14), 24, 24)));
    };
    wall(length * 0.045, length * 0.128);
    wall(length * 0.212, length * 0.325);
    // The Citadel on its rock, close enough to fill the window.
    const rock = length * 0.17;
    const spot = point(rock, far - 46);
    plan.citadel = { x: spot.x, z: spot.z, yaw: spot.yaw };
    for (let k = -3; k <= 3; k++) plan.avoid.push(lotAt(point(rock + k * 18, far - 34), 64, 20));
    plan.mounds = [];
    for (const [k, off, wide, high] of [[-52, 52, 46, 9], [54, 54, 50, 10], [-14, 92, 90, 20], [40, 96, 80, 17]] as const) {
      const p = point(rock + k, far - off);
      plan.mounds.push({ x: p.x, z: p.z, wide, high, tint: 0xc9a873 });
    }
    // The park on its green hill, inside the loop.
    const park = length * 0.255;
    for (const [k, off, wide, high] of [[0, 40, 38, 7.5], [-30, 36, 26, 4.5], [32, 38, 28, 5]] as const) {
      const p = point(park + k, half + off);
      plan.mounds.push({ x: p.x, z: p.z, wide, high, tint: 0x6aa04c });
    }
    for (let k = -3; k <= 3; k++) {
      plan.avoid.push(lotAt(point(park + k * 14, half + 24), 42, 16));
      if (!taken(park + k * 14)) {
        tree(park + k * 14, half + 7 + wobble(k + 20) * 4, k % 2 ? "palm" : "ficus", 1.1);
        tree(park + k * 14 + 6, half + 13 + wobble(k + 40) * 4, k % 2 ? "ficus" : "palm", 1.15);
      }
    }
    for (const k of [-3.4, 3.4]) box(park - 42, half + 4.4, 2.2, 1, 4.4, 1, 0xd8bb88, 0, k);
    box(park - 42, half + 4.4, 4.7, 1.3, 0.7, 8.4, 0xe6d2a4);
    nameplate(park - 50, ["حديقة الأزهر"]);
    // Tombs with ribbed domes behind the wall.
    for (const [share, off] of [[0.25, 16], [0.275, 22], [0.305, 15]] as const) {
      const s = length * share;
      box(s, far - off, 3, 7, 6, 7, 0xdcc08e);
      post(s, far - off, 7, 6, 2, 0xd2b47f);
      post(s, far - off, 8.9, 5.2, 1.9, 0xc9a873);
      post(s, far - off, 10.3, 3.7, 1, 0xc9a873);
      post(s, far - off, 11.1, 1.9, 0.7, 0xc9a873);
      post(s, far - off, 12, 0.2, 1.4, 0xd8a83c);
    }
    gantry(length * 0.105, [["كورنيش النيل"], ["القلعة"], ["الأزهر", "الحسين"]]);
    gantry(length * 0.47, [["التجمع"], ["العباسية"], ["مدينة نصر"]]);
    gantry(length * 0.8, [["الدراسة"], ["نفق الأزهر"], ["وسط البلد"]]);
    nameplate(18, ["شارع", "صلاح سالم"]);
    nameplate(length * 0.52, ["شارع", "صلاح سالم"]);
    for (const share of [0.4, 0.7, 0.9]) {
      const a = length * share;
      if (cross(a) || taken(a)) continue;
      const p = point(a, half + 2.2);
      post(a, half + 2.2, 4, 0.5, 8, 0x6b7177);
      box(a, half + 2.2, 9.6, 5.4, 3.2, 0.36, 0x2b2f33, -0.2);
      plan.billboards.push({ x: p.x + Math.sin(p.yaw - 0.2) * 0.22, y: 9.6, z: p.z + Math.cos(p.yaw - 0.2) * 0.22, yaw: p.yaw - 0.2, w: 5, h: 2.8 });
    }
  }

  if (theme === "airport") {
    const { gateIn, gateOut, departFrom, departTo, arriveFrom, arriveTo } = layAirport(length);
    plan.gates = [gateIn, gateOut];
    plan.lampTall = true;
    plan.cartGap = length * 4;
    plan.crowd = { left: false, cap: 60 };
    plan.busy = [{ from: departFrom - 14, to: departTo + 14 }, { from: arriveFrom - 14, to: arriveTo + 20 }];
    plan.only = [];
    curbs(0xf0c014, 0x1c2024);
    const open = (s: number) => !taken(s) && !cross(s) && ![gateIn, gateOut].some((g) => Math.abs(s - g) < 16);
    const hall = (s: number) => (s > 176 && s < 440) || (s > 755 && s < 1020);
    every(12, 6, (s, i) => {
      if (!open(s)) return;
      tree(s, -half - 2, "palm", 0.95 + wobble(i) * 0.3);
      if (!hall(s)) tree(s, half + 2, i % 2 ? "palm" : "ficus", 0.95);
    });
    // The gates: a white wing over the road, a window on each side, and the arms hang on the model.
    for (const [s, lines] of [[gateIn, ["مطار القاهرة", `كارت الدخول ${KARTA === 15 ? "١٥" : KARTA} جنيه`]], [gateOut, ["الخروج", "صلاح سالم"]]] as const) {
      for (const side of [-1, 1]) {
        box(s, side * (half + 1.5), 1.35, 1.9, 2.7, 3.4, 0xf1f2ef, 0, 0.6);
        box(s, side * (half + 1.5), 1.75, 1.96, 1, 2.4, 0x22303a, 0, 0.6);
        box(s, side * (half + 1.5), 0.4, 2, 0.5, 3.5, 0x0f7d84, 0, 0.6);
        box(s, side * (half + 1.5), 4.3, 0.7, 3.4, 0.9, 0x8f979d, 0, 0.6);
        box(s, side * (half + 0.3), 0.55, 0.34, 1.1, 0.44, 0xf0c014);
        box(s, side * half * 0.55, 6.35, half + 3.6, 0.5, 9, 0xf4f5f3);
      }
      box(s, 0, 6.02, half * 2 + 6, 0.2, 9.2, 0x0f7d84);
      board(s - 4.7, 0, 7.6, 13, 2, [...lines], "#0f5f66", "#ffffff");
      for (const off of [-half * 0.5, half * 0.5]) box(s, off, 5.6, 0.7, 0.6, 0.1, s === gateIn ? 0xe8b33a : 0x37c46a, 0, 4.7);
      plan.avoid.push(lotAt(point(s, 0), half * 2 + 9, 12));
    }
    const sign = (s: number, lines: string[], bg = "#123f7a") => {
      for (const a of [-1.5, 1.5]) post(s, half + 3.6 + a, 1.9, 0.13, 3.8, 0x8f959b);
      board(s, half + 3.6, 3.7, 4.2, 1.9, lines, bg, "#ffffff", 0, true);
    };
    sign(gateIn - 22, ["هدّي", "جهّز فلوس الكارت"], "#a8281e");
    gantry(departFrom - 24, [["↑ صالة الوصول"], ["→ صالة السفر"]]);
    gantry(arriveFrom - 24, [["↑ الخروج"], ["→ صالة الوصول"]]);
    sign(gateOut + 40, ["مع السلامة", "رحلة سعيدة"], "#0f5f66");
    // The names of the halls on the glass, turned to the road.
    for (const [from, to, words] of [[departFrom, departTo, "صالة السفر"], [arriveFrom, arriveTo, "صالة الوصول"]] as const)
      for (const share of [0.15, 0.85]) {
        const p = point(from + (to - from) * share, half + 12.9);
        plan.boards.push({ lines: [words], x: p.x, y: 6, z: p.z, yaw: p.yaw - Math.PI / 2, w: 13, h: 2, bg: "#0f5f66", ink: "#ffffff" });
      }
    // The car park on the outside of the second side.
    const lot = (arriveFrom + gateOut) / 2;
    box(lot, -half - 27, 0.06, 40, 0.1, gateOut - arriveFrom - 20, ASPHALT);
    for (let s = arriveFrom + 20, i = 0; s < gateOut - 20; s += 4.2, i++) for (const [row, off] of [[0, 14], [1, 24], [2, 34]] as const) {
      box(s, -half - off, 0.12, 5, 0.02, 0.12, 0xf4f4f0, 0, 2.1);
      if (wobble(i * 3 + row) < 0.34) continue;
      const p = point(s, -half - off);
      plan.parked.push({ id: ["car-city", "car-taxi", "suv-white", "suv-black", "car-muscle"][(i + row * 2) % 5]!, x: p.x, z: p.z, yaw: p.yaw + Math.PI / 2 });
    }
    plan.billboards.push(...[0.1, 0.74].map((share) => {
      const s = length * share;
      const p = point(s, half + 5);
      post(s, half + 5, 4, 0.5, 8, 0x6b7177);
      box(s, half + 5, 9.6, 6.4, 3.6, 0.36, 0x2b2f33, -0.2);
      return { x: p.x + Math.sin(p.yaw - 0.2) * 0.22, y: 9.6, z: p.z + Math.cos(p.yaw - 0.2) * 0.22, yaw: p.yaw - 0.2, w: 6, h: 3.2 };
    }));
  }

  if (theme === "desert") {
    const SAND = 0xd9bd8a;
    otherWay(5, 13, 0xd2b27c);
    plan.lampTall = true;
    plan.crowd = { left: false, cap: 40 };
    plan.setback[1] = 15;
    plan.only = [{ from: 0.4, to: 0.43 }, { from: 0.9, to: 0.925 }];
    plan.busy = [0.17, 0.4, 0.66, 0.9].map((share) => ({ from: length * share - 55, to: length * share + 75 }));
    plan.bands.push(
      { from: half + 2.5, to: half + 14, y: 0.05, color: SAND },
      { from: half, to: half + 2.4, y: 0.13, color: 0x8b8b8c },
    );
    for (let s = 3; s < length; s += 6) {
      box(s, -half - 0.9, 0.5, 0.3, 0.8, 6.1, 0xd6d2c9);
      if (!cross(s) && !taken(s)) {
        box(s, half + 2.8, 0.7, 0.07, 0.3, 6.1, 0xb4babf);
        post(s, half + 2.9, 0.38, 0.12, 0.76, 0x8d9499);
      }
    }
    // Dunes near and far, a few dry bushes, and palms where there is water.
    plan.mounds = [];
    every(19, 6, (s, i) => {
      if (plan.openings.some((item) => Math.abs(s - item.s) < 22)) return;
      const town = plan.only!.some((v) => s > length * v.from - 24 && s < length * v.to + 24);
      for (const [side, near] of [[1, town ? 44 : 20], [-1, 40]] as const) {
        const wide = 9 + wobble(i * 3 + side) * 11;
        const p = point(s, side * (half + near + wide / 2 + wobble(i * 7 + side) * (side > 0 ? 24 : 60)));
        plan.mounds!.push({ x: p.x, z: p.z, wide, high: 1 + wobble(i * 11 + side) * 2.6, tint: [0xdfc391, 0xd3b47e, 0xe6cd9f][i % 3]! });
      }
      if (i % 3 === 0 && !taken(s)) post(s, half + 7 + wobble(i) * 5, 0.28, 0.9, 0.5, 0x8c8a4a);
    });
    for (const share of [0.17, 0.4, 0.66, 0.9]) for (let k = -3; k < 6; k++) if (!cross(length * share + k * 13)) tree(length * share + k * 13, half + 10.5, "palm", 1.1 + wobble(k + 9) * 0.3);
    // Greenhouses and rows of olive trees: farms in the sand.
    for (const share of [0.24, 0.34, 0.71, 0.84]) for (let k = 0; k < 4; k++) {
      const s = length * share + k * 11;
      box(s, half + 30, 1.1, 24, 2.1, 7.4, k % 2 ? 0xe9efe9 : 0xdde7e0);
      box(s, half + 30, 2.3, 24, 0.5, 4.6, 0xf3f7f3);
      plan.avoid.push(lotAt(point(s, half + 30), 24, 8));
      for (let n = 0; n < 3; n++) tree(s - 48, half + 20 + n * 7, "ficus", 0.62);
    }
    plan.mills = [];
    for (let k = 0; k < 9; k++) {
      const p = point(length * 0.44 - k * 46, -half - 62 - (k % 2) * 26);
      plan.mills.push({ x: p.x, z: p.z, yaw: p.yaw + 0.5, high: 30 });
    }
    // The gates: a long roof on thick legs, with a booth on each side and the lanes open.
    TOLLS.forEach((share, i) => {
      const s = length * share;
      for (const side of [-1, 1]) {
        box(s, side * (half + 1.3), 2.9, 0.9, 5.8, 1.6, 0x0b6b45);
        box(s, side * (half + 1.3), 1.15, 1.5, 2.3, 2.6, 0xf1eee6, 0, 3.2);
        box(s, side * (half + 1.3), 1.6, 1.54, 0.8, 1.8, 0x22303a, 0, 3.2);
      }
      box(s, 0, 6.1, half * 2 + 5, 0.7, 8, 0xf1eee6);
      box(s, 0, 5.72, half * 2 + 5.2, 0.24, 8.2, 0xf0c014);
      board(s - 4.2, 0, 7.3, 14, 1.7, [i ? "بوابة إسكندرية" : "بوابة القاهرة", "كارت الطريق ١٠ جنيه"], "#0b6b45", "#ffffff");
      for (let k = 0; k < 6; k++) {
        const off = -half + LANE * (k + 0.5);
        box(s, off, 5.3, 0.7, 0.6, 0.1, 0x1f2124, 0, 4.1);
        box(s, off, 5.3, 0.34, 0.34, 0.12, 0x37c46a, 0, 4.1);
      }
      plan.avoid.push(lotAt(point(s, 0), half * 2 + 8, 12));
    });
    const sign = (s: number, lines: string[], bg = "#0b6b45") => {
      const off = half + 4.6;
      for (const a of [-1.7, 1.7]) post(s, off + a, 2, 0.14, 4, 0x8f959b);
      board(s, off, 3.8, 4.6, 2, lines, bg, "#ffffff", 0, true);
    };
    for (const share of RADARS) {
      const s = length * share;
      sign(s - 110, ["رادار قدامك", "السرعة ٣٥"], "#a8281e");
      post(s, half + 3.4, 2.1, 0.18, 4.2, 0x6b7177);
      box(s, half + 3.1, 4.2, 0.7, 0.5, 0.9, 0xf0c014);
      box(s, half + 3.1, 4.2, 0.3, 0.3, 0.94, 0x17181b);
    }
    sign(length * 0.115, ["الإسكندرية ٢٠٠ كم", "السادات ٧٥ كم"]);
    sign(length * 0.235, ["وادي النطرون ٤٠ كم", "الإسكندرية ١٢٠ كم"]);
    sign(length * 0.375, ["رست هاوس", "٢٠٠ متر"], "#123f7a");
    sign(length * 0.465, ["أهلاً بيك في إسكندرية"], "#123f7a");
    sign(length * 0.62, ["القاهرة ٢٠٠ كم"]);
    sign(length * 0.74, ["انتبه", "عواصف رملية"], "#a8281e");
    sign(length * 0.955, ["الشيخ زايد", "الأهرامات"]);
    for (const share of [0.06, 0.205, 0.32, 0.44, 0.55, 0.69, 0.81, 0.93]) {
      const a = length * share;
      if (cross(a) || taken(a)) continue;
      const p = point(a, half + 9);
      post(a, half + 9, 4, 0.6, 8, 0x6b7177);
      box(a, half + 9, 10.2, 8.4, 4.4, 0.4, 0x2b2f33, -0.2);
      plan.billboards.push({ x: p.x + Math.sin(p.yaw - 0.2) * 0.24, y: 10.2, z: p.z + Math.cos(p.yaw - 0.2) * 0.24, yaw: p.yaw - 0.2, w: 8, h: 4 });
      plan.avoid.push(lotAt(p, 9, 5));
    }
  }

  if (theme === "country") {
    plan.crowd = { left: false, cap: 46 };
    plan.cartGap = 128;
    plan.lampTall = true;
    // Houses on the right stand behind the dirt, and on the left across the canal.
    plan.setback = [31, 4.5];
    plan.only = VILLAGES;
    const SAND = 0xcbb083;
    plan.bands.push(
      { from: half + 2.5, to: half + 5.2, y: 0.07, color: SAND },
      { from: half - 0.05, to: half + 0.3, y: 0.06, color: SAND },
      { from: -half + 0.05, to: -half - 0.3, y: 0.06, color: SAND },
      { from: -half - 2.5, to: -half - 3.7, y: 0.07, color: SAND },
      { from: -half - 3.7, to: -half - 4.9, y: 0.06, color: 0x6f9a45 },
      { from: -half - 4.9, to: -half - 5.3, y: 0.04, color: 0x7a6242 },
      { from: -half - 5.3, to: -half - 16.4, y: 0.03, color: 0x2c6a72, wet: true },
      { from: -half - 16.4, to: -half - 17.2, y: 0.04, color: 0x7a6242 },
      { from: -half - 17.2, to: -half - 19.4, y: 0.1, color: 0x6f9a45 },
      // The other way runs on the far bank.
      { from: -half - 19.4, to: -half - 28.6, y: 0.05, color: ASPHALT },
      { from: -half - 28.6, to: -half - 31, y: 0.07, color: SAND },
    );
    plan.dashes.push(-half - 22.4, -half - 25.5);
    plan.movers.push({ kind: "cars", offset: -half - 21, y: 0.02, speed: -12, count: 9 }, { kind: "cars", offset: -half - 27, y: 0.02, speed: -8, count: 6 });
    const bends = (s: number, reach = 20) => {
      const a = at(s - reach).yaw - at(s + reach).yaw;
      return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > 0.14;
    };
    // Weeping trees along the canal, palms here and there, and reeds in the water.
    every(13, 6, (s, i) => {
      if (cross(s)) return;
      tree(s, -half - 4.3, "willow", 0.95 + wobble(i) * 0.35);
      if (i % 3 === 1) tree(s + 5, -half - 18.3, i % 2 ? "willow" : "palm", 1 + wobble(i + 9) * 0.3);
      for (let k = 0; k < 4; k++) post(s + 3, -half - 5.5 - wobble(i * 4 + k) * 0.7, 0.55, 0.07, 1 + wobble(i + k) * 0.5, k % 2 ? 0x5f8f3a : 0x7fa64a, k * 0.45);
      if (i % 2 && !taken(s)) tree(s, half + 4.6, "palm", 1 + wobble(i + 30) * 0.35);
    });
    // The fields: clover, maize, wheat and turned earth, one plot after another with a ditch between them.
    const plot = 31;
    every(plot, 12, (s, i) => {
      if (bends(s)) return;
      if (VILLAGES.some((v) => s > length * v.from - 18 && s < length * v.to + 18)) return;
      for (const [near, deep] of [[half + 8.5, 24], [half + 34.5, 20]] as const) {
        const kind = Math.floor(wobble(i * 5 + near) * 4);
        const mid = near + deep / 2;
        if (plan.openings.some((item) => Math.abs(s - item.s) < plot / 2 + 9)) continue;
        box(s, mid, 0.05, deep, 0.16, plot - 2.4, [0x5faa3c, 0x6b5a34, 0xd2b04a, 0x6e5238][kind]!);
        box(s, mid, 0.03, deep, 0.12, 1.1, 0x4f7f86, 0, plot / 2 - 0.4);
        if (kind === 0) for (let k = 0; k < 5; k++) box(s, near + 2 + k * (deep / 5), 0.16, 0.35, 0.1, plot - 3, 0x74bf4a);
        if (kind === 1) for (let k = 0; k < 9; k++) {
          const off = near + 1 + k * ((deep - 2) / 8);
          box(s, off, 0.95, 0.55, 1.7, plot - 3.4 - (k % 3) * 0.8, k % 2 ? 0x4f8f2f : 0x5c9c38);
          box(s, off, 1.9, 0.3, 0.3, plot - 4.2 - (k % 2), 0xc7b35a);
        }
        if (kind === 2) for (let k = 0; k < 10; k++) box(s, near + 0.9 + k * ((deep - 1.6) / 9), 0.42, 0.85, 0.66, plot - 3.2, k % 2 ? 0xdcbc5a : 0xcaa53f);
        if (kind === 3) for (let k = 0; k < 11; k++) box(s, near + 0.9 + k * ((deep - 1.6) / 10), 0.16, 0.6, 0.16, plot - 3, 0x7d6044);
      }
    });
    // Small bridges over the canal: a slab with low brick walls.
    for (const share of [0.19, 0.4, 0.66, 0.9]) {
      const s = length * share;
      box(s, -half - 11, 0.3, 16.6, 0.34, 4, 0xb9ab92);
      for (const edge of [-1.9, 1.9]) box(s, -half - 11, 0.78, 16.6, 0.7, 0.28, 0xa8583c, 0, edge);
      for (const off of [-half - 9, -half - 14.8]) box(s, off, 0.05, 0.8, 0.5, 4, 0x8f8571);
      plan.avoid.push(lotAt(point(s, -half - 12), 16, 5));
    }
    // A water wheel turning its back to the road, stacks of hay, and a buffalo under a tree.
    for (const share of [0.135, 0.3, 0.57, 0.8]) {
      const s = length * share;
      if (cross(s)) continue;
      for (let k = 0; k < 3; k++) {
        post(s, half + 6.6, 0.6, 1.9, 1.2, 0xd9b95a, k * 2.3);
        post(s, half + 6.6, 1.4, 1.3, 0.5, 0xe2c66a, k * 2.3);
      }
      box(s - 4, half + 6.6, 0.85, 0.62, 0.66, 1.5, 0x3a3230, 0.3);
      box(s - 4, half + 6.3, 1.1, 0.34, 0.36, 0.5, 0x332b2a, 0.3, -1);
      for (const a of [-0.2, 0.2]) for (const b of [-0.5, 0.5]) box(s - 4, half + 6.6 + a, 0.28, 0.14, 0.56, 0.14, 0x2b2423, 0, b);
    }
    // Blue and green signs on two legs, at the side of the road.
    const sign = (s: number, lines: string[], bg: string) => {
      const off = half + 4.3;
      for (const a of [-1.5, 1.5]) post(s, off + a, 1.9, 0.12, 3.8, 0x8f959b);
      board(s, off, 3.5, 4, 1.7, lines, bg, "#ffffff", 0, true);
    };
    sign(length * 0.1, ["بنها ٣٥ كم", "طنطا ٨٠ كم"], "#0b6b45");
    sign(length * 0.33, ["هدّي السرعة", "خروج جرارات"], "#123f7a");
    sign(length * 0.53, ["القاهرة ٣٠ كم"], "#0b6b45");
    sign(length * 0.84, ["مزلقان", "انتبه"], "#123f7a");
    nameplate(20, ["الطريق الزراعي", "القاهرة - الإسكندرية"], half + 1.4);
  }

  if (theme === "ring") {
    const leg = length / EXITS.length;
    const exitS = (i: number) => plan.openings[i]!.s;
    plan.lampTall = true;
    plan.crowd = { left: false, cap: 60 };
    plan.setback = [18.4, 12];
    plan.only = RING_TOWNS;
    // People stand where somebody may stop: by the station and past the exit.
    plan.busy = plan.openings.map((item) => ({ from: item.s - 62, to: item.s + 66 }));
    plan.bridge = { from: leg * 1.72, to: leg * 1.94 };
    const river = (s: number) => s > leg * 1.72 && s < leg * 1.94;
    const SAND = 0xc2a878;
    plan.bands.push(
      { from: half + 2.5, to: half + 14.6, y: 0.04, color: SAND },
      { from: -half, to: -half - 2.4, y: 0.16, color: CONCRETE },
      { from: -half - 2.4, to: -half - 2.7, y: 0.17, color: 0xf0c014 },
      { from: -half - 2.7, to: -half - 18, y: 0.05, color: ASPHALT },
      { from: -half - 18, to: -half - 21, y: 0.1, color: SAND },
    );
    plan.dashes.push(-half - 5.8, -half - 8.9, -half - 12, -half - 15);
    plan.movers.push({ kind: "cars", offset: -half - 7.3, y: 0, speed: -16, count: 9 }, { kind: "cars", offset: -half - 13.4, y: 0, speed: -12, count: 9 });
    for (let s = 3; s < length; s += 6) {
      // Concrete between the two ways, and steel on the outside, open at the exits.
      box(s, -half - 1.2, 0.62, 0.34, 0.95, 6.12, 0xd6d2c9);
      box(s, -half - 1.2, 0.28, 0.7, 0.4, 6.12, 0xc4c0b6);
      if (cross(s)) continue;
      if (river(s)) {
        for (const off of [half + 2.75, -half - 18.3]) {
          box(s, off, 0.5, 0.3, 0.9, 6.1, 0xf0ece0);
          box(s, off, 1.25, 0.1, 0.1, 6.1, 0x3f7fa8);
        }
      } else {
        box(s, half + 2.75, 0.74, 0.07, 0.32, 6.1, 0xb4babf);
        post(s, half + 2.85, 0.4, 0.12, 0.8, 0x8d9499);
      }
    }
    // The river under the road.
    for (const [off, wide] of [[half + 64, 122], [-half - 80, 122]] as const) {
      const from = leg * 1.74;
      const long = leg * 0.18;
      box(from + long / 2, off, -0.01, wide, 0.12, long, 0x2c6a72);
      for (const edge of [-1, 1]) box(from + long / 2, off, 0.03, wide, 0.12, 5, 0x5f8f3a, 0, edge * (long / 2 + 2));
      plan.avoid.push(lotAt(point(from + long / 2, off), wide, long + 8));
    }
    board(leg * 1.71, half + 3.6, 3, 3, 1.1, ["نهر النيل"], "#123f7a", "#ffffff", 0, true);
    for (const a of [-1.2, 1.2]) post(leg * 1.71, half + 3.6 + a, 1.5, 0.1, 3, 0x8f959b);
    // Far outside by the Haram exit, over empty sand.
    for (const [s, off, base, high] of [[exitS(1) + 118, half + 78, 62, 42], [exitS(1) + 205, half + 98, 58, 39], [exitS(1) + 262, half + 74, 28, 18]] as const)
      for (let k = 0; k < 14; k++) box(s, off, (high / 14) * (k + 0.5), base * (1 - k / 14), high / 14 + 0.05, base * (1 - k / 14), [0xd9b77c, 0xcfab70, 0xe0c088][k % 3]!, 0.5);
    EXITS.forEach((to, i) => {
      const s = exitS(i);
      const name = ROAD_NAMES[to];
      gantry(s - 250, [["↑ الطريق الدائري"], [`↑ ${ROAD_NAMES[EXITS[(i + 1) % EXITS.length]!]}`, "النزلة بعد الجاية"], [`→ ${name}`, "٢٥٠ متر"]]);
      for (const a of [-1.5, 1.5]) post(s - 480, half + 4.2 + a, 1.9, 0.12, 3.8, 0x8f959b);
      board(s - 480, half + 4.2, 3.6, 4.2, 1.8, [name, "٥٠٠ متر"], "#0b6b45", "#ffffff", 0, true);
      // Arrows on the lane that slows down, and its thick broken line.
      for (let k = 0; k < 9; k++) box(s - 12 - k * 10, half - LANE, 0.115, 0.3, 0.02, 5, 0xf4f4f0);
      for (const back of [30, 58]) {
        box(s - back, half - LANE / 2, 0.115, 0.22, 0.02, 2.6, 0xf4f4f0);
        box(s - back + 1.5, half - LANE / 2 + 0.45, 0.115, 1, 0.02, 0.24, 0xf4f4f0);
      }
      // A road of the town goes over this one, half way to the next exit.
      const b = s + leg * 0.43;
      if (!river(b % length)) {
        box(b, -6, 7.4, 92, 0.8, 9, 0xc4bfb4);
        for (const edge of [-4.4, 4.4]) box(b, -6, 8.2, 92, 0.9, 0.24, 0xdad5ca, 0, edge);
        for (const off of [half + 4.6, -half - 1.2, -half - 20]) {
          box(b, off, 3.6, 1, 7.2, 5.4, 0xbab5aa);
          if (off < 0) continue;
          for (const y of [0.4, 0.9, 1.4]) box(b, off, y, 1.04, 0.25, 5.44, y === 0.9 ? 0x1a1a1a : 0xf0c014);
        }
        board(b - 4.7, 0, 7.5, 8, 1.1, [i % 2 ? "التزم الحارة بتاعتك" : "السرعة القصوى ٩٠"], "#123f7a", "#ffffff");
        plan.avoid.push(lotAt(point(b, -6), 96, 11));
      }
      // Advertising on one leg, where the drivers look.
      for (const more of [150, 420]) {
        const a = (s + more) % length;
        if (river(a)) continue;
        post(a, half + 8, 4, 0.6, 8, 0x6b7177);
        const p = point(a, half + 8);
        box(a, half + 8, 10.2, 8.4, 4.4, 0.4, 0x2b2f33, -0.2);
        plan.billboards.push({ x: p.x + Math.sin(p.yaw - 0.2) * 0.24, y: 10.2, z: p.z + Math.cos(p.yaw - 0.2) * 0.24, yaw: p.yaw - 0.2, w: 8, h: 4 });
        plan.avoid.push(lotAt(p, 9, 5));
      }
    });
    // Green plots outside before the farm road, and palms along the sand.
    every(40, 14, (s, i) => {
      if (cross(s) || river(s)) return;
      const town = plan.only!.some((v) => s > length * v.from - 24 && s < length * v.to + 24);
      if (s > leg * 4.3 && !town) {
        box(s, half + 32, 0.05, 32, 0.16, 36, [0x5faa3c, 0xd2b04a, 0x4f8f2f][i % 3]!);
        plan.avoid.push(lotAt(point(s, half + 32), 32, 36));
      }
      if (!taken(s)) tree(s, half + 5.4, i % 3 ? "palm" : "ficus", 0.95 + wobble(i) * 0.3);
      if (i % 2) tree(s + 9, -half - 20, "palm", 0.95 + wobble(i + 50) * 0.3);
    });
  }

  if (theme === "downtown") {
    plan.crowd.cap = 180;
    plan.cartGap = 72;
    plan.signals = placeSignals(length, (s) => at(s).yaw, (s) => taken(s) || nearOpening(s, plan.openings, length, 16));
    const open = (s: number) => taken(s) || cross(s) || nearSignal(s, plan.signals, length);
    const zone = (s: number) => (s < length * 0.34 ? "louq" : s < length * 0.62 ? "centre" : "ataba");
    plan.signals.forEach((s, i) => {
      // A side street on both hands, with cars waiting in it.
      const mid = (CROSS.from + CROSS.to) / 2;
      for (const side of [-1, 1]) {
        plan.avoid.push(lotAt(point(s + mid, side * (half + 11)), 20, CROSS.to - CROSS.from));
        box(s + mid, side * (half + 10), 0.08, 19.6, 0.14, CROSS.to - CROSS.from - 0.6, ASPHALT);
        for (let k = 0; k < 4; k++) box(s + mid, side * (half + 3 + k * 4.4), 0.16, 2.2, 0.02, 0.16, 0xe8e4da);
        const p = point(s + mid + side * 1.7, side * (half + 5.4));
        plan.parked.push({ id: ["car-taxi", "suv-white", "car-city", "car-muscle"][(i + (side > 0 ? 2 : 0)) % 4]!, x: p.x, z: p.z, yaw: p.yaw + (side * Math.PI) / 2 });
        // What closes the view at its end.
        box(s + mid, side * (half + 22), 7, 3, 14, 12, 0xe6d5b2);
        for (let f = 0; f < 5; f++) for (const slide of [-3.4, 0, 3.4]) box(s + mid, side * (half + 20.4), 2.4 + f * 2.4, 0.1, 1.3, 1, f % 2 ? 0x5b7a6a : 0x3f4f5c, 0, slide);
        // The mast: a pole at the curb and an arm over the lanes.
        post(s, side * (half + 0.55), 3.1, 0.2, 6.2, 0x3b4046);
        box(s, side * (half - 1.9), 6.05, 5, 0.13, 0.13, 0x3b4046);
        for (const k of [0, 1, 2, 3]) box(s, side * (half + 0.55), 0.25 + k * 0.3, 0.23, 0.15, 0.23, k % 2 ? 0x17181b : 0xf0c014);
      }
    });
    // Ficus trees, iron benches, and café tables by Bab El-Louq.
    every(17, 8, (s, i) => {
      if (open(s)) return;
      const side = i % 2 ? 1 : -1;
      if (zone(s) !== "ataba") tree(s, side * (half + 1.9), "ficus", 0.95 + wobble(i) * 0.3);
      if (zone(s) === "louq") {
        post(s + 4, -side * (half + 1.2), 0.72, 0.7, 0.05, 0xb98a4a);
        post(s + 4, -side * (half + 1.2), 0.36, 0.07, 0.7, 0x3a3029);
        for (const slide of [-0.65, 0.65]) box(s + 4, -side * (half + 1.2), 0.44, 0.42, 0.07, 0.42, 0x7a4a2c, 0, slide);
      }
    });
    // Ataba: the wall of old books on the left, clothes and goods on both sides.
    const spines = [0x8c2f2f, 0x2f4f6b, 0x2f6b4a, 0xc9a24a, 0x6b3a6a, 0xd8d0bc, 0x3a3a3a];
    const rolls = [0xd23c2a, 0xf0a020, 0x4f9a3a, 0x2f68b4, 0x8a3a6a, 0xf4f4f0];
    every(7, 3, (s, i) => {
      if (zone(s) !== "ataba" || open(s)) return;
      const books = s < length * 0.8;
      for (const side of [-1, 1]) {
        if (wobble(i * 3 + side) < 0.16) continue;
        const off = side * (half + 1.05);
        if (side < 0 && books) {
          box(s, off - 0.35, 1.2, 0.14, 2.4, 4.6, 0x6b4a30);
          box(s, off, 2.46, 1.3, 0.08, 4.8, i % 2 ? 0x2f7d4b : 0xb7432f);
          for (let row = 0; row < 4; row++) {
            box(s, off - 0.12, 0.42 + row * 0.5, 0.42, 0.04, 4.5, 0x8a5a34);
            for (let k = 0; k < 9; k++) box(s, off - 0.12, 0.63 + row * 0.5, 0.3, 0.34 + wobble(i * 9 + k + row) * 0.08, 0.42, spines[(i + k * 3 + row) % spines.length]!, 0, -2 + k * 0.5);
          }
        } else if ((i + (side > 0 ? 1 : 0)) % 2) {
          for (const slide of [-1, 1]) box(s, off, 0.8, 0.05, 1.6, 0.05, 0x9aa0a6, 0, slide);
          box(s, off, 1.6, 0.05, 0.05, 2.05, 0x9aa0a6);
          for (let k = 0; k < 8; k++) box(s, off, 1.2, 0.46, 0.72, 0.09, rolls[(i * 2 + k) % rolls.length]!, 0, -0.84 + k * 0.24);
        } else {
          box(s, off, 0.5, 0.95, 0.08, 2.4, 0x8a5a34);
          for (let k = 0; k < 6; k++) post(s, off, 0.78, 0.2, 0.5, rolls[(i + k) % rolls.length]!, -0.95 + k * 0.38);
          for (const slide of [-1.1, 1.1]) box(s, off, 1.15, 0.05, 2.3, 0.05, 0x6b4a30, 0, slide);
          box(s, off, 2.32, 1.4, 0.06, 2.7, rolls[(i + 3) % rolls.length]!);
        }
      }
    });
    // El-Azhar flyover crosses over Ataba.
    const over = length * 0.72;
    box(over, 0, 10.9, 96, 0.9, 8.4, 0xc4bfb4);
    for (const edge of [-4.1, 4.1]) box(over, 0, 11.7, 96, 0.8, 0.2, 0xdad5ca, 0, edge);
    for (const off of [-half - 3.9, half + 3.9]) box(over, off, 5.1, 1.5, 10.2, 2.4, 0xbab5aa);
    board(over - 4.35, 0, 10.8, 7, 1.15, ["كوبري الأزهر"], "#123f7a", "#ffffff");
    plan.avoid.push(lotAt(point(over, 0), 96, 9.4));
    plan.movers.push({ kind: "bridge", offset: 0, y: 11.35, speed: 9, count: 6, s: over });
    // The square with the man in the tarboosh, on his stone.
    const square = length * 0.4;
    plan.avoid.push(lotAt(point(square, -half - 9), 17, 15));
    const stand = -half - 8;
    post(square, stand, 0.2, 9.4, 0.26, 0x6f9a52);
    post(square, stand, 0.3, 6.4, 0.3, 0xd9d2c4);
    box(square, stand, 1.9, 2, 3.2, 2, 0xb9a98a);
    for (const y of [0.55, 3.45]) box(square, stand, y, 2.4, 0.26, 2.4, 0xcdbd9c);
    box(square, stand, 4.35, 0.52, 1.5, 0.42, 0x4a4f48);
    box(square, stand, 5.45, 0.72, 0.9, 0.46, 0x4a4f48);
    post(square, stand, 6.15, 0.42, 0.46, 0x4a4f48);
    post(square, stand, 6.52, 0.4, 0.36, 0x6b2a26);
    for (const slide of [-5, 5]) post(square, stand, 0.9, 0.5, 1.4, 0x5f8f4a, slide);
    // Metro stairs under a red M.
    for (const [share, name] of [[0.06, "محمد نجيب"], [0.53, "العتبة"], [0.9, "السادات"]] as const) {
      let s = length * share;
      while (open(s)) s += 3;
      box(s, half + 1.3, 0.5, 1.5, 0.9, 3.4, 0x8f959b);
      box(s, half + 1.3, 0.97, 1.1, 0.04, 3, 0x1d1f22);
      post(s, half + 0.75, 1.9, 0.1, 3.8, 0x565c62, -2);
      board(s - 2, half + 0.75, 3.6, 1.1, 1.1, ["M"], "#c8202c", "#ffffff", 0, true);
      board(s - 2, half + 0.75, 2.75, 1.7, 0.5, [name], "#123f7a", "#ffffff", 0, true);
    }
    every(23, 15, (s, i) => {
      if (open(s) || open(s + 4) || zone(s) === "ataba" || Math.abs(s - square) < 14) return;
      const p = point(s, -half - 1.25);
      plan.parked.push({ id: ["car-city", "suv-black", "car-taxi", "scoot-classic"][i % 4]!, x: p.x, z: p.z, yaw: p.yaw });
    });
    gantry(length * 0.035, [["ميدان التحرير"], ["باب اللوق"], ["العتبة", "الأوبرا"]]);
    gantry(length * 0.47, [["رمسيس"], ["العتبة"], ["الموسكي", "الأزهر"]]);
    nameplate(24, ["باب اللوق", "وسط البلد"]);
    nameplate(square - 12, ["ميدان", "طلعت حرب"]);
    nameplate(length * 0.64, ["ميدان العتبة"]);
  }

  if (theme === "nile" || theme === "sea") {
    const beach = theme === "sea";
    plan.crowd.cap = 110;
    every(15, 6, (s, i) => {
      if (taken(s) || cross(s)) return;
      for (const side of [-1, 1]) if ((i + (side > 0 ? 1 : 0)) % 2) tree(s, side * (half + 2.1), "palm", 0.95 + wobble(i) * 0.25);
    });
    every(30, 14, (s, i) => {
      if (taken(s)) return;
      const off = -half - 1.7;
      box(s, off, 0.48, 0.5, 0.1, 1.8, beach ? 0x2f7fd0 : 0x7a5230);
      box(s, off, 0.24, 0.36, 0.4, 1.4, 0xd8d2c4);
      if (beach && i % 2) {
        post(s, off, 1.25, 0.07, 2.5, 0xf4f4f0, 1.5);
        plan.rounds.push({ ...plan.rounds[plan.rounds.length - 1]!, y: 2.45, sx: 1.9, sy: 0.16, sz: 1.9, tint: i % 4 === 1 ? 0xe0503c : 0xf2c14e });
      }
    });
    if (beach) {
      nameplate(20, ["طريق البحر"]);
      nameplate(length * 0.9, ["الشاليهات"]);
    } else {
      nameplate(20, ["كورنيش النيل"]);
      nameplate(length * 0.42, ["الجزيرة"]);
      nameplate(length * 0.86, ["المعدّية"]);
    }
  }

  if (theme === "ninety") {
    otherWay(4.4, 9.6, GRASS);
    curbs(0xf7f7f4, 0x1c2024);
    plan.setback[1] = 3.2;
    plan.lampTall = true;
    plan.cartGap = 112;
    plan.crowd.cap = 90;
    plan.bands.push({ from: half + 2.5, to: half + 6, y: 0.11, color: 0xe2dccf }, { from: half + 5.1, to: half + 5.8, y: 0.2, color: GRASS });
    every(13, 4, (s, i) => {
      tree(s, -half - 2.2, "palm", 1 + wobble(i) * 0.25);
      if (i % 2) for (const slide of [-3.4, 3.4]) box(s, -half - 2.2, 0.36, 1.5, 0.5, 2.2, i % 4 === 1 ? 0xc23b5a : 0xe4a02c, 0, slide);
      if (!taken(s)) tree(s, half + 4.1, i % 3 ? "palm" : "ficus", 0.85);
      tree(s + 6, -half - 15.6, "palm", 0.95);
    });
    every(26, 12, (s, i) => {
      if (taken(s)) return;
      // Granite benches and planters on the wide paving.
      box(s, half + 3.4, 0.42, 0.5, 0.14, 1.9, 0x8d8a84);
      box(s, half + 3.4, 0.2, 0.36, 0.34, 1.5, 0xb9b4a8);
      if (i % 3 === 0) for (const slide of [-1.6, 0, 1.6]) {
        post(s, half + 4.8, 3.3, 0.08, 6.6, 0xdfe3e6, slide);
        box(s, half + 4.8, 5.9, 0.03, 0.8, 1.2, [0xc8402f, 0xf4f4f0, 0x1c2430][(slide + 1.6) / 1.6]!, 0, slide + 0.62);
      }
    });
    gantry(length * 0.13, [["العين السخنة", "الطريق الدائري"], ["التجمع الخامس"], ["التسعين الجنوبي"]]);
    gantry(length * 0.63, [["طريق السويس"], ["وسط البلد"], ["التسعين الشمالي"]]);
    nameplate(20, ["شارع التسعين", "التجمع الخامس"]);
    nameplate(length * 0.52, ["شارع التسعين", "القاهرة الجديدة"]);
    // A dancing fountain in the middle of the divide.
    for (const s of [length * 0.3, length * 0.8]) {
      post(s, -half - 2.2, 0.34, 3.6, 0.5, 0xcfc8ba);
      post(s, -half - 2.2, 0.56, 3.1, 0.1, 0x57b7d8);
      for (const [slide, up] of [[-0.8, 1.1], [0, 2], [0.8, 1.1]] as const) post(s, -half - 2.2, 0.6 + up / 2, 0.14, up, 0xe6f7ff, slide);
    }
  } else if (theme === "mehwar") {
    otherWay(5.6, 10.6, 0xd2b27c);
    curbs(0xe8d2a4, 0xc98f5a);
    plan.setback[1] = 6.4;
    plan.lampTall = true;
    plan.cartGap = 112;
    plan.crowd.cap = 60;
    // Green bicycle lane, a planted verge, then the walk by the walls.
    plan.bands.push({ from: half + 2.55, to: half + 5.1, y: 0.1, color: 0x2f8f5b }, { from: half + 5.1, to: half + 7.6, y: 0.13, color: 0x7ba657 }, { from: half + 7.6, to: half + 9, y: 0.12, color: PAVING });
    const rail = -half - 2.8;
    every(22, 8, (s) => {
      box(s, rail, 3.3, 1.15, 6.6, 1.5, CONCRETE);
      box(s, rail, 6.75, 4.6, 0.8, 1.7, 0xd6d2c9);
      box(s, rail, 0.35, 1.9, 0.5, 2.3, 0xf0c014);
    });
    // The two beams the trains ride on follow the street in short pieces.
    for (let s = 0; s < length; s += 3) for (const off of [-1.65, 1.65]) box(s + 1.5, rail + off, 7.62, 0.72, 0.95, 3.12, 0xdedad0);
    plan.movers.push({ kind: "monorail", offset: rail - 1.65, y: 8.1, speed: 17, count: 4 }, { kind: "monorail", offset: rail + 1.65, y: 8.1, speed: -15, count: 4 });
    every(16, 6, (s, i) => {
      if (!taken(s)) tree(s, half + 6.3, i % 4 === 0 ? "palm" : "ficus", 0.8 + wobble(i) * 0.25);
      tree(s + 8, -half - 18, i % 3 ? "ficus" : "palm", 0.95);
      if (i % 2) box(s, half + 3.8, 0.14, 0.9, 0.02, 1.7, 0xf4f4f0);
    });
    every(118, 66, (s, i) => {
      if (taken(s)) return;
      // Roadside advertising on one steel leg.
      post(s, half + 6.4, 3.4, 0.5, 6.8, 0x6b7177);
      const { x, z, yaw } = point(s, half + 6.4);
      box(s, half + 6.4, 8.6, 6.4, 3.4, 0.36, 0x2b2f33, 0.22 * (i % 2 ? 1 : -1));
      plan.billboards.push({ x: x - Math.sin(yaw) * -0.22, y: 8.6, z: z - Math.cos(yaw) * -0.22, yaw: yaw + 0.22 * (i % 2 ? 1 : -1), w: 6, h: 3 });
    });
    gantry(length * 0.09, [["الواحات", "مدينة ٦ أكتوبر"], ["الشيخ زايد"], ["ميدان جهينة"]]);
    gantry(length * 0.4, [["الإسكندرية", "الصحراوي"], ["وسط القاهرة"], ["المهندسين"]]);
    gantry(length * 0.72, [["مدينة ٦ أكتوبر"], ["الشيخ زايد"], ["محطة المونوريل"]]);
    nameplate(24, ["محور ٢٦ يوليو", "الشيخ زايد"]);
    // A covered foot bridge with stairs on both ends.
    const s = length * 0.26;
    const wide = half + 7;
    box(s, 0, 5.75, wide * 2, 0.35, 2.4, 0xb7bcc0);
    box(s, 0, 8.15, wide * 2, 0.14, 2.8, 0x2f7fa8);
    for (const edge of [-1.15, 1.15]) {
      box(s, 0, 6.35, wide * 2, 0.9, 0.07, 0x3f7fa8, 0, edge);
      for (let off = -wide; off <= wide + 0.1; off += wide / 5) box(s, off, 7.1, 0.1, 2.1, 0.1, 0xe8ebed, 0, edge);
    }
    for (const side of [1]) {
      box(s, side * (wide - 0.4), 2.8, 0.5, 5.6, 0.5, 0x9aa0a6);
      for (let k = 0; k < 14; k++) box(s, side * (wide - 0.6), 0.25 + k * 0.4, 1.8, 0.14, 0.5, 0xc2c6c9, 0, 1.4 + (14 - k) * 0.46);
    }
    box(s, -half - 0.8, 2.8, 0.5, 5.6, 0.5, 0x9aa0a6);
    plan.avoid.push(lotAt(point(s, half + 9), 6, 12));
  } else if (theme === "road9") {
    // The old surface metro runs beside the whole street.
    const [near, far] = [-half - 5.3, -half - 9.3];
    plan.setback[0] = 12.4;
    curbs(0xf7f4ea, 0x2f7a52);
    // Strings of warm bulbs from tree to tree.
    every(19, 8, (s, i) => {
      if (cross(s)) return;
      const across = half + 1.6;
      let last = point(s, -across);
      let lastY = 5.9;
      for (let k = 1; k <= 8; k++) {
        const t = k / 8;
        const next = point(s + (i % 2 ? t * 5 : 5 - t * 5), -across + t * across * 2);
        const y = 5.9 - Math.sin(t * Math.PI) * 0.8;
        plan.wires.push({ a: [last.x, lastY, last.z], b: [next.x, y, next.z] });
        if (k < 8) plan.rounds.push({ x: next.x, y: y - 0.14, z: next.z, yaw: 0, sx: 0.2, sy: 0.24, sz: 0.2, tint: 0xffdf8f });
        last = next;
        lastY = y;
      }
    });
    plan.crowd.left = false;
    plan.crowd.cap = 130;
    plan.bands.push({ from: -half - 0.25, to: -half - 2.4, y: 0.13, color: 0xcfc3ac }, { from: -half - 3, to: -half - 11.6, y: 0.08, color: 0x7d7468 }, { from: -half - 11.6, to: -half - 15, y: 0.12, color: 0x6f9a52 });
    for (const track of [near, far]) for (const rail of [-0.72, 0.72]) plan.bands.push({ from: track + rail + 0.05, to: track + rail - 0.05, y: 0.26, color: 0x9a9084 });
    for (let s = 0; s < length; s += 1.5) for (const track of [near, far]) box(s, track, 0.15, 2.3, 0.12, 0.3, 0x5a4c40);
    for (let s = 0; s < length; s += 3) {
      // Iron fence between the walk and the line, open at the station.
      box(s + 1.5, -half - 2.7, 1.42, 0.05, 0.06, 3.06, 0x2f5d43);
      box(s + 1.5, -half - 2.7, 0.35, 0.16, 0.5, 3.06, 0xb9ad98);
      for (const slide of [-1, 0, 1]) box(s + 1.5, -half - 2.7, 1, 0.05, 0.9, 0.05, 0x2f5d43, 0, slide);
    }
    every(30, 10, (s) => {
      post(s, -half - 7.3, 3.2, 0.2, 6.4, 0x7d8388);
      box(s, -half - 7.3, 5.9, 5.4, 0.1, 0.1, 0x7d8388);
      const [a, b] = [point(s, near), point(s + 15, near)];
      const c = point(s + 30, near);
      const [d, e, f] = [point(s, far), point(s + 15, far), point(s + 30, far)];
      for (const [m, n] of [[a, b], [b, c], [d, e], [e, f]] as const) plan.wires.push({ a: [m.x, 5.5, m.z], b: [n.x, 5.5, n.z] });
    });
    plan.movers.push({ kind: "metro", offset: near, y: 0.3, speed: 13, count: 5 }, { kind: "metro", offset: far, y: 0.3, speed: -12, count: 9 });
    const byHall = (s: number) => [0.2, 0.68].some((share) => Math.abs(s - length * share) < 8);
    // Old ficus trees meet over the road.
    every(11, 3, (s, i) => {
      if (!taken(s)) tree(s, half + 1.9, "ficus", 1.5 + wobble(i) * 0.4);
      if (i % 2 && !byHall(s)) tree(s, -half - 1.3, "ficus", 1.45 + wobble(i + 40) * 0.4);
      if (i % 2) tree(s + 4, -half - 13.4, "ficus", 1.2);
    });
    every(19, 14, (s, i) => {
      if (taken(s)) return;
      // Café tables under umbrellas.
      post(s, half + 1.15, 0.72, 0.7, 0.05, 0xf4efe2);
      post(s, half + 1.15, 1.15, 0.05, 2.1, 0xe8e0d0);
      post(s, half + 1.15, 2.2, 1.9, 0.1, [0x2f6b4a, 0xb7432f, 0xe7d9b8][i % 3]!);
      post(s, half + 1.15, 2.32, 1.1, 0.14, [0x2f6b4a, 0xb7432f, 0xe7d9b8][i % 3]!);
      for (const slide of [-0.62, 0.62]) box(s, half + 1.15, 0.42, 0.4, 0.07, 0.4, 0x7a4a2c, 0, slide);
    });
    every(27, 20, (s, i) => {
      if (byHall(s)) return;
      const { x, z, yaw } = point(s + 3, -half - 1.35);
      plan.parked.push({ id: ["car-city", "scoot-classic", "car-taxi", "bike-hara"][i % 4]!, x, z, yaw });
    });
    // The station: platforms, a long roof, and a bridge over the rails.
    for (const [mid, name] of [[length * 0.2, "محطة المعادي"], [length * 0.68, "محطة ثكنات المعادي"]] as const) {
      for (let k = -9; k <= 9; k++) {
        const s = mid + k * 3;
        box(s, -half - 7.3, 0.62, 1.5, 0.85, 3.08, 0xc9c0ae);
        box(s, -half - 7.3, 1.06, 1.5, 0.04, 3.08, 0xe0d8c6);
        box(s, -half - 7.3, 3.95, 3.4, 0.14, 3.08, 0x8f3b2a);
        if (k % 3 === 0) {
          box(s, -half - 7.3, 2.5, 0.18, 2.9, 0.18, 0xe9e2d2);
          if (k % 2) box(s, -half - 7.3, 1.45, 0.45, 0.1, 1.5, 0x3f6f94);
        }
      }
      board(mid + 9, -half - 7.3, 3.2, 2.6, 0.75, [name], "#0d4f9e", "#ffffff", 0, true);
      board(mid - 9, -half - 7.3, 3.2, 2.6, 0.75, [name], "#0d4f9e", "#ffffff", 0, true);
      // Ticket hall by the walk.
      box(mid, -half - 1.35, 1.7, 1.9, 3.2, 7, 0xe9dcc0);
      box(mid, -half - 1.35, 3.42, 2.2, 0.24, 7.4, 0x8f3b2a);
      for (const slide of [-2, 0, 2]) box(mid, -half - 0.38, 1.25, 0.06, 2.1, 1.3, 0x3a3029, 0, slide);
      const hall = point(mid, -half - 0.32);
      plan.boards.push({ lines: [name], x: hall.x, y: 2.86, z: hall.z, yaw: hall.yaw + Math.PI / 2, w: 5, h: 0.72, bg: "#0d4f9e", ink: "#ffffff" });
      const s = mid + 5.5;
      box(s, -half - 5.4, 6.7, 10, 0.24, 1.7, 0xa9b0b5);
      for (const edge of [-0.8, 0.8]) box(s, -half - 5.4, 7.2, 10, 0.8, 0.06, 0x2f5d43, 0, edge);
      box(s, -half - 0.9, 3.4, 0.4, 6.6, 0.4, 0x8d9499);
    }
    nameplate(16, ["شارع ٩", "المعادي"]);
    nameplate(length * 0.45, ["شارع ٩", "ROAD 9"]);
  } else if (theme === "alex") {
    // The sea is on the left: a wide walk, a stone wall, sand, and the water beyond.
    plan.lampTall = true;
    plan.crowd.cap = 150;
    plan.cartGap = 84;
    plan.bands.push({ from: -half - 2.5, to: -half - 4.6, y: 0.12, color: 0xf1ebdc }, { from: -half - 4.9, to: -half - 11.5, y: 0.02, color: 0xe8c98a }, { from: -half - 10.9, to: -half - 11.9, y: 0.06, color: 0xf4fbff });
    const WALL = 0xf6f0e0;
    const bridge = length * 0.42;
    for (let s = 0; s < length; s += 3) {
      box(s + 1.5, -half - 4.75, 0.45, 0.34, 0.9, 3.12, WALL);
      box(s + 1.5, -half - 4.75, 0.94, 0.46, 0.1, 3.12, 0xe2d6bb);
    }
    // Umbrellas on the sand, two chairs under each.
    const cloths = [0xe0463a, 0x2a86c8, 0xf0b428, 0x2f9a6a, 0xe86aa0];
    every(9, 4, (s, i) => {
      if (Math.abs(s - bridge) < 34) return;
      const off = -half - 7.4 - wobble(i) * 2.6;
      post(s, off, 1.1, 0.06, 2.2, 0xf4f1ea);
      post(s, off, 2.14, 2.1, 0.08, cloths[i % 5]!);
      post(s, off, 2.24, 1.3, 0.12, i % 2 ? 0xffffff : cloths[(i + 2) % 5]!);
      for (const slide of [-0.7, 0.7]) {
        box(s, off + 0.2, 0.3, 0.7, 0.07, 0.5, 0xf7f4ea, 0, slide);
        box(s, off + 0.52, 0.52, 0.07, 0.5, 0.5, cloths[(i + 1) % 5]!, 0, slide);
      }
    });
    // Benches and palms on the walk.
    every(18, 9, (s, i) => {
      box(s, -half - 3.9, 0.46, 0.5, 0.1, 2, 0x2f7fa8);
      box(s, -half - 4.16, 0.78, 0.08, 0.5, 2, 0x2f7fa8);
      tree(s + 7, -half - 3.4, "palm", 1 + wobble(i) * 0.2);
      if (!taken(s) && !cross(s)) tree(s, half + 2, "palm", 0.8);
    });
    // Fishing boats: a hull, a cabin, and a striped side.
    every(74, 30, (s, i) => {
      const off = -half - 24 - wobble(i) * 22;
      const color = [0x2a6aa3, 0xd23c2a, 0x2f8f5b][i % 3]!;
      box(s, off, 0.45, 1.9, 0.8, 5.2, 0xf7f4ea, 0.3);
      box(s, off, 0.72, 2, 0.2, 5.3, color, 0.3);
      box(s, off, 1.35, 1.2, 1, 1.5, color, 0.3, 0.6);
      post(s, off, 2.6, 0.08, 3, 0x8a5a34);
    });
    // Concrete blocks that break the waves, along the edge of the sand.
    every(26, 13, (s, i) => {
      for (let k = 0; k < 4; k++) box(s, -half - 12.2 - (k % 2) * 0.9, 0.4, 1, 0.9, 1, 0xb7b2a6, 0.4 + k * 0.7 + i, (k - 1.5) * 1.05);
    });
    // Stanley bridge: cream towers in pairs with green caps, arches between them, and lamps along the rails.
    for (const at0 of [-30, 0, 30]) for (const side of [-1, 1]) {
      const s = bridge + at0;
      const off = side * (half + 1.5);
      box(s, off, 4.2, 2, 8.4, 2, 0xf0e2c2);
      for (const y of [1.6, 5.4, 8.5]) box(s, off, y, 2.35, 0.24, 2.35, 0xc8a878);
      for (const slide of [-1.02, 1.02]) box(s, off, 3.4, 0.7, 2.2, 0.06, 0x3a4a52, 0, slide);
      box(s, off - side * 1.02, 6.9, 0.06, 1.3, 0.8, 0x3a4a52);
      for (let k = 0; k < 5; k++) box(s, off, 8.8 + k * 0.4, 2.1 - k * 0.42, 0.42, 2.1 - k * 0.42, 0x2f7a5a);
      post(s, off, 11.2, 0.09, 1, 0xe8b23a);
    }
    for (let k = -14; k < 14; k++) for (const side of [-1, 1]) {
      const s = bridge + k * 2.14 + 1.07;
      if ([-30, 0, 30].some((tower) => Math.abs(s - bridge - tower) < 1.6)) continue;
      box(s, side * (half + 0.95), 1.02, 0.22, 0.12, 2.2, 0xf0e2c2);
      for (const slide of [-0.7, 0, 0.7]) post(s, side * (half + 0.95), 0.52, 0.12, 0.9, 0xf0e2c2, slide);
    }
    plan.avoid.push(lotAt(point(bridge, half + 3), 8, 66));
    // The old fort far out on the water.
    const fort = length * 0.12;
    box(fort, -half - 46, 0.8, 24, 2, 26, 0xc9ab74);
    box(fort, -half - 46, 4.6, 15, 7, 15, 0xe3cb98);
    box(fort, -half - 46, 9.4, 8.5, 3.4, 8.5, 0xe9d4a6);
    for (const x of [-7.6, 7.6]) for (const slide of [-7.6, 7.6]) {
      post(fort, -half - 46 + x, 4.9, 3.4, 8.2, 0xdcc18a, slide);
      post(fort, -half - 46 + x, 9.2, 3.8, 0.5, 0xf0dfb6, slide);
    }
    for (let k = -5; k <= 5; k++) box(fort, -half - 38.4, 8.35, 0.5, 0.6, 0.8, 0xf0dfb6, 0, k * 1.35);
    gantry(length * 0.07, [["المنتزه"], ["ستانلي", "سيدي جابر"], ["محطة الرمل"]]);
    gantry(length * 0.7, [["محطة الرمل"], ["سان ستيفانو"], ["بحري", "القلعة"]]);
    nameplate(22, ["طريق الجيش", "كورنيش إسكندرية"]);
    nameplate(bridge - 40, ["كوبري ستانلي"]);
  } else if (theme === "haram") {
    plan.lampTall = true;
    plan.crowd.cap = 170;
    plan.cartGap = 70;
    const gate = length * GATE_SHARE;
    const byGate = (s: number) => Math.abs(s - gate) < 48;
    plan.bands.push({ from: half + 2.5, to: half + 3, y: 0.14, color: 0xd9c090 }, { from: -half - 2.5, to: -half - 3, y: 0.14, color: 0xd9c090 });
    // Nothing is built in front of the desert.
    // The road bends here, so the open space starts well inside the bend.
    plan.avoid.push(lotAt(point(gate, -half - 100), 220, 92));
    plan.setback = [1.6, 1.6];
    every(20, 8, (s, i) => {
      if (!taken(s)) tree(s, half + 1.7, "palm", 0.95 + wobble(i) * 0.2);
      if (!byGate(s)) tree(s + 9, -half - 1.7, "palm", 0.95 + wobble(i + 30) * 0.2);
    });
    // Souvenir tables: rows of little pyramids, brass lamps and papyrus on a stand.
    every(31, 15, (s, i) => {
      for (const side of [1, -1]) {
        if ((side > 0 && taken(s)) || (side < 0 && byGate(s)) || (i + (side > 0 ? 0 : 1)) % 2) continue;
        const off = side * (half + 1);
        box(s, off, 0.62, 0.9, 0.08, 2.6, 0x7a4a2c);
        box(s, off, 0.32, 0.8, 0.56, 2.4, [0xb7432f, 0x2a6aa3, 0x2f7d4b][i % 3]!);
        for (let k = 0; k < 5; k++) {
          const slide = -1 + k * 0.5;
          if (k % 2) post(s, off, 0.84, 0.16, 0.36, 0xd9a520, slide);
          else for (let n = 0; n < 3; n++) box(s, off, 0.72 + n * 0.1, 0.36 - n * 0.12, 0.1, 0.36 - n * 0.12, 0xe0bd80, 0, slide);
        }
        for (const slide of [-1.25, 1.25]) box(s, off, 1.3, 0.05, 2.6, 0.05, 0x6b4a30, 0, slide);
        box(s, off, 2.6, 1.3, 0.06, 2.9, [0xe0a81c, 0xc8402f, 0x2f8f7a][i % 3]!);
      }
    });
    // Tall neon names of hotels and halls, the way the street looks at night.
    const neon = [["فندق", "النيل"], ["بازار", "توت"], ["عطور", "الشرق"], ["مسرح", "الليل"], ["فندق", "الواحة"], ["بردي", "الملكة"]];
    every(62, 40, (s, i) => {
      if (byGate(s) || taken(s)) return;
      const side = i % 2 ? -1 : 1;
      post(s, side * (half + 1.9), 3.5, 0.16, 7, 0x5a5148);
      box(s, side * (half + 1.9), 6.9, 2.5, 2.1, 0.16, 0x2a1f3a);
      for (const turn of [-0.1, 0.1]) {
        const p = point(s, side * (half + 1.9), -turn);
        plan.boards.push({ lines: neon[i % neon.length]!, x: p.x, y: 6.9, z: p.z, yaw: p.yaw, w: 2.3, h: 1.9, bg: ["#7a1f5c", "#0f5a78", "#8a3a10"][i % 3]!, ink: "#ffe9a8", twoSided: true });
      }
    });
    every(120, 70, (s, i) => {
      if (byGate(s)) return;
      const p = point(s, -half - 1.35);
      plan.parked.push({ id: i % 2 ? "car-taxi" : "car-city", x: p.x, z: p.z, yaw: p.yaw });
    });
    gantry(length * 0.07, [["الأهرامات"], ["الطالبية", "المريوطية"], ["ميدان الجيزة"]]);
    gantry(length * 0.31, [["الأهرامات", "أبو الهول"], ["المتحف الكبير"], ["الفيوم"]]);
    gantry(length * 0.66, [["ميدان الجيزة"], ["وسط البلد"], ["المهندسين"]]);
    nameplate(22, ["شارع الهرم", "الجيزة"]);
    nameplate(length * 0.55, ["شارع الهرم", "PYRAMIDS ST."]);
    // The board over the gate faces the road.
    const { x, z, yaw } = point(gate, -half - 3.4);
    plan.boards.push({ lines: ["أهرامات الجيزة", "GIZA PYRAMIDS"], x, y: 5.9, z, yaw: yaw + Math.PI / 2, w: 7.4, h: 1.7, bg: "#e6cd98", ink: "#5a3512" });
  } else if (theme === "shubra") {
    plan.crowd.cap = 180;
    plan.cartGap = 50;
    curbs(0xf0c014, 0x2a2622);
    // Earth on both edges, and what the builders left: sand, bricks and steel.
    plan.bands.push({ from: half - 0.9, to: half + 0.1, y: 0.07, color: 0x8a7150 }, { from: -half + 0.9, to: -half - 0.1, y: 0.07, color: 0x8a7150 });
    every(34, 19, (s, i) => {
      if (taken(s) || cross(s)) return;
      const off = half + 2;
      if (i % 2) for (let k = 0; k < 4; k++) box(s, off, 0.2 + k * 0.24, 0.9, 0.22, 1.5 - k * 0.2, 0xa8583c, k * 0.05);
      else for (let k = 0; k < 4; k++) post(s, off, 0.14 + k * 0.2, 1.7 - k * 0.42, 0.22, 0xcdae78);
    });
    // Washing between the houses, high over the street.
    every(38, 30, (s, i) => {
      if (cross(s)) return;
      const [a, b] = [point(s, -half - 2.4), point(s, half + 2.4)];
      plan.wires.push({ a: [a.x, 8.4, a.z], b: [b.x, 8.4, b.z] });
      for (let k = 0; k < 9; k++) box(s, -half + 0.6 + k * ((half * 2 - 1.2) / 8), 7.9 - (k % 3) * 0.1, 0.85, 0.9 + (k % 3) * 0.2, 0.05, [0xf7f7f4, 0xd3455b, 0x2f68b4, 0xf2c14e, 0x5fa87a, 0xe98a4a][(k + i) % 6]!);
    });
    // Two crossings of the ring road, high over the street.
    for (const [i, share] of [[0, 0.17], [1, 0.62]] as const) {
      const s = length * share;
      const mid = i ? 6 : -6;
      box(s, mid, 11.4, 74, 0.9, 8.4, 0xc4bfb4);
      box(s, mid, 10.6, 74, 0.8, 5.2, 0xb3aea3);
      for (const edge of [-4.1, 4.1]) box(s, mid, 12.25, 74, 0.8, 0.2, 0xdad5ca, 0, edge);
      for (const off of [-half - 4.4, half + 4.4]) {
        box(s, off, 5.1, 1.7, 10.2, 2.2, 0xbab5aa);
        box(s, off, 9.7, 2.4, 1, 6.4, 0xb3aea3);
        for (const y of [0.4, 0.9, 1.4]) box(s, off, y, 1.74, 0.25, 2.24, y === 0.9 ? 0x1a1a1a : 0xf0c014);
      }
      board(s - 4.35, 0, 11.3, 7, 1.15, ["الطريق الدائري"], "#123f7a", "#ffffff");
      plan.avoid.push(lotAt(point(s, mid), 74, 9.4));
      plan.movers.push({ kind: "bridge", offset: mid, y: 11.85, speed: 9, count: 5, s });
    }
    const queues: number[] = [];
    every(46, 26, (s) => queues.push(s));
    const stock = [0xd23c2a, 0xf0a020, 0x4f9a3a, 0xf2d04a, 0x8a3a6a, 0x2f68b4];
    every(11, 5, (s, i) => {
      for (const side of [1, -1]) {
        // Leave the tuk-tuk queues free.
        if (side < 0 && queues.some((q) => s > q - 5 && s < q + 9)) continue;
        if ((side > 0 && taken(s)) || wobble(i * 3 + side) < 0.3) continue;
        const off = side * (half + 0.95);
        const kind = (i + (side > 0 ? 0 : 1)) % 3;
        const cloth = [0xc8402f, 0x2a6aa3, 0xe0a81c, 0x2f7d4b][(i + side + 1) % 4]!;
        if (kind === 0) {
          // Fruit stall under a tarpaulin.
          box(s, off, 0.5, 0.95, 0.08, 2.5, 0x8a5a34);
          for (const slide of [-1.1, 1.1]) for (const o of [-0.4, 0.4]) box(s, off + o, 1.05, 0.05, 2.1, 0.05, 0x6b4a30, 0, slide);
          box(s, off, 2.12, 1.35, 0.06, 2.8, cloth);
          for (let k = 0; k < 4; k++) box(s, off, 0.66, 0.74, 0.26, 0.5, stock[(i + k) % stock.length]!, 0, -0.93 + k * 0.62);
        } else if (kind === 1) {
          // Clothes rail.
          for (const slide of [-1, 1]) box(s, off, 0.8, 0.05, 1.6, 0.05, 0x9aa0a6, 0, slide);
          box(s, off, 1.6, 0.05, 0.05, 2.05, 0x9aa0a6);
          for (let k = 0; k < 8; k++) box(s, off, 1.2, 0.46, 0.72, 0.09, stock[(i * 2 + k) % stock.length]!, 0, -0.84 + k * 0.24);
        } else {
          // Plastic goods and gas cylinders on the curb.
          for (let k = 0; k < 3; k++) post(s, off, 0.36, 0.42, 0.6, k === 1 ? 0x3f8fb0 : 0xc9ccce, -0.6 + k * 0.55);
          box(s, off, 0.3, 0.6, 0.5, 0.6, stock[i % stock.length]!, 0.3, 1.2);
        }
      }
    });
    // Tangled cables: along both sides, and across.
    const poles: number[] = [];
    every(24, 9, (s) => {
      poles.push(s);
      for (const side of [-1, 1]) {
        post(s, side * (half + 0.42), 3.6, 0.16, 7.2, 0x6b5a48);
        box(s, side * (half + 0.42), 6.7, 1.3, 0.1, 0.1, 0x6b5a48);
        box(s, side * (half + 0.62), 4.5, 0.4, 0.6, 0.35, 0x7d8388);
      }
    });
    poles.forEach((s, i) => {
      const next = poles[(i + 1) % poles.length]!;
      const b = next > s ? next : next + length;
      for (const side of [-1, 1]) for (const [shift, y] of [[-0.45, 6.75], [0, 6.75], [0.45, 6.75], [0.2, 5.7], [0.1, 5.2]] as const) {
        const m = point(s, side * (half + 0.42) + shift);
        const n = point(b, side * (half + 0.42) + shift);
        const mid = point((s + b) / 2, side * (half + 0.42) + shift);
        const sag = 0.35 + wobble(i * 5 + shift * 10) * 0.6;
        plan.wires.push({ a: [m.x, y, m.z], b: [mid.x, y - sag, mid.z] }, { a: [mid.x, y - sag, mid.z], b: [n.x, y, n.z] });
      }
      if (i % 2) {
        const [m, n, mid] = [point(s, -half - 0.4), point(s + 5, half + 0.4), point(s + 2.5, 0)];
        plan.wires.push({ a: [m.x, 6.6, m.z], b: [mid.x, 5.9, mid.z] }, { a: [mid.x, 5.9, mid.z], b: [n.x, 6.6, n.z] });
      }
    });
    // Tuk-tuks wait in line at every corner.
    queues.forEach((s, i) => {
      for (let k = 0; k < 3; k++) {
        const p = point(s + k * 2.7, -half - 0.95);
        plan.parked.push({ id: ["tuk-balad", "tuk-night", "tuk-gold", "tuk-load"][(i + k) % 4]!, x: p.x, z: p.z, yaw: p.yaw });
      }
      board(s - 2, -half - 1.4, 2.9, 1.8, 0.7, ["موقف توك توك"], "#f0c014", "#17181b", 0, true);
      post(s - 2, -half - 1.4, 1.3, 0.08, 2.6, 0x565c62);
    });
    // Factory chimneys far behind the houses.
    for (const share of [0.08, 0.35, 0.8]) {
      const s = length * share;
      const p = point(s, -half - 26);
      plan.rounds.push({ x: p.x, y: 13, z: p.z, yaw: 0, sx: 2.4, sy: 26, sz: 2.4, tint: 0xa8583c });
      for (const y of [20, 23]) plan.rounds.push({ x: p.x, y, z: p.z, yaw: 0, sx: 2.5, sy: 1.1, sz: 2.5, tint: 0xf4f0e6 });
    }
    nameplate(18, ["الشارع الجديد", "شبرا الخيمة"]);
    nameplate(length * 0.5, ["الشارع الجديد", "حي شرق شبرا"]);
  }
  return plan;
}

/** A rectangle lying across the road that no building may touch. `wide` is across, `deep` is along. */
function lotAt(place: { x: number; z: number; p: Spot }, wide: number, deep: number): Lot {
  return { x: place.x, z: place.z, rx: place.p.rx, rz: place.p.rz, w: wide, d: deep };
}
