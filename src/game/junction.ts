/** The roads that lead to each other, and where. Going straight past an opening stays on the road. */
export type LinkedRoad = "hara" | "haram" | "country" | "ring" | "mehwar" | "road9" | "ninety" | "shubra" | "nile" | "ezba" | "desert" | "alex-corniche" | "downtown" | "azhar" | "salah" | "airport";
/** One opening in the curb. `home` is where it likes to be, as a share of the lap. */
type Joint = { home: number; left?: LinkedRoad; right?: LinkedRoad };
/** The same opening on a road that was laid: `s` is in meters. */
export type Opening = { s: number; left?: LinkedRoad; right?: LinkedRoad };

/** The exits of the ring road, in the order a driver meets them. It runs one way, with the exits on the right. */
export const EXITS = ["mehwar", "haram", "road9", "ninety", "shubra", "country"] as const satisfies readonly LinkedRoad[];

export const JOINTS: Record<LinkedRoad, readonly Joint[]> = {
  // The old square, where three roads meet.
  hara: [{ home: 0.77, right: "haram", left: "country" }],
  haram: [{ home: 0.05, right: "hara", left: "country" }, { home: 0.74, right: "ring" }],
  country: [{ home: 0.05, right: "haram", left: "hara" }, { home: 0.34, right: "ezba" }, { home: 0.6, right: "ring" }],
  mehwar: [{ home: 0.16, right: "desert" }, { home: 0.55, right: "ring" }],
  // A thousand meters by the canal from the farm road to the Nile, and five hundred more back.
  ezba: [{ home: 0.02, right: "country" }, { home: 0.67, right: "nile" }],
  nile: [{ home: 0.8, right: "ezba" }],
  desert: [{ home: 0.03, right: "mehwar" }, { home: 0.5, right: "alex-corniche" }],
  "alex-corniche": [{ home: 0.1, right: "desert" }],
  road9: [{ home: 0.56, right: "ring" }],
  ninety: [{ home: 0.05, right: "salah" }, { home: 0.46, right: "ring" }],
  // Downtown goes under the old city through the tunnel, and comes up at the Citadel.
  downtown: [{ home: 0.5, right: "azhar" }],
  azhar: [{ home: 0.016, right: "downtown" }, { home: 0.378, right: "salah" }],
  salah: [{ home: 0.03, right: "azhar" }, { home: 0.41, right: "airport" }, { home: 0.62, right: "ninety" }],
  // One way round the terminal, and the way out is the way in.
  airport: [{ home: 0.012, right: "salah" }],
  shubra: [{ home: 0.47, right: "ring" }],
  ring: EXITS.map((right, i) => ({ home: i / EXITS.length + 0.036, right })),
};
export const isLinked = (road: string): road is LinkedRoad => road in JOINTS;
export const ROAD_NAMES: Record<LinkedRoad, string> = {
  hara: "الحارة", haram: "شارع الهرم", country: "الطريق الزراعي", ring: "الطريق الدائري",
  mehwar: "الشيخ زايد", road9: "المعادي", ninety: "التجمع الخامس", shubra: "شبرا الخيمة",
  nile: "طريق النيل", ezba: "جسر الترعة", desert: "الطريق الصحراوي", "alex-corniche": "كورنيش إسكندرية",
  downtown: "وسط البلد", azhar: "نفق الأزهر", salah: "صلاح سالم", airport: "مطار القاهرة",
};

/** Half of the opening in the curb, in meters along the road. */
export const MOUTH = 6.5;
/** How far past the curb the next road begins. */
export const DEEP = 9;

/** The first straight place from home on that is clear of the service bays. */
export function placeJunction(home: number, length: number, yawAt: (s: number) => number, blocked: (s: number) => boolean) {
  const turn = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const from = length * home;
  for (let s = from; s < from + Math.min(length * 0.3, 420); s += 3) {
    if ([-16, -12, -8, -4, 0, 4, 8, 12].some((d) => blocked(s + d))) continue;
    if (turn(yawAt(s - 15), yawAt(s + 15)) > 0.12) continue;
    return Math.round(s);
  }
  return Math.round(from);
}

/** Every opening of a road, laid where it fits. */
export const layOpenings = (road: LinkedRoad, length: number, yawAt: (s: number) => number, blocked: (s: number) => boolean): Opening[] =>
  JOINTS[road].map(({ home, left, right }) => ({ s: placeJunction(home, length, yawAt, blocked), left, right }));

/** Which side of the square the vehicle has gone out of, if any. */
export function wayOut(gap: number, side: number, half: number): "left" | "right" | null {
  if (Math.abs(gap) > MOUTH || Math.abs(side) < half + DEEP) return null;
  return side > 0 ? "right" : "left";
}

/** Inside the opening the curb does not hold the vehicle. */
export const inMouth = (gap: number, wide = 0.9) => Math.abs(gap) < MOUTH - wide;

/** Keeps carts, riders and stops away from the square. */
export function nearJunction(s: number, junction: number, length: number, margin = 5) {
  const gap = ((((s - junction) % length) + length * 1.5) % length) - length / 2;
  return Math.abs(gap) < MOUTH + margin;
}
export const nearOpening = (s: number, openings: readonly Opening[], length: number, margin = 5) => openings.some((item) => nearJunction(s, item.s, length, margin));

/** The opening that leads to `to`, and on which hand it is. */
export function openingTo(openings: readonly Opening[], to: string): { s: number; side: "left" | "right" } | null {
  for (const item of openings) {
    if (item.right === to) return { s: item.s, side: "right" };
    if (item.left === to) return { s: item.s, side: "left" };
  }
  return null;
}

/** Where the opening to `to` likes to be, as a share of the lap. */
export const homeOf = (road: LinkedRoad, to: string) => JOINTS[road].find((joint) => joint.right === to || joint.left === to)?.home ?? 0;
/** Meters on the roads between the first and the last of a way, about right before they are laid. */
export const between = (here: LinkedRoad, way: readonly LinkedRoad[], lengthOf: (road: LinkedRoad) => number) =>
  way.slice(0, -1).reduce((sum, road, i) => {
    const share = homeOf(road, way[i + 1]!) - homeOf(road, i ? way[i - 1]! : here);
    return sum + Math.round((((share % 1) + 1) % 1) * lengthOf(road));
  }, 0);

/** The roads to take one after another, without the one he is on. Empty when he is there, null when there is no way. */
export function route(from: string, to: string): LinkedRoad[] | null {
  if (!isLinked(from) || !isLinked(to)) return null;
  const seen = new Map<LinkedRoad, LinkedRoad | null>([[from, null]]);
  for (const road of seen.keys()) {
    if (road === to) {
      const way: LinkedRoad[] = [];
      for (let at: LinkedRoad | null = to; at && at !== from; at = seen.get(at)!) way.unshift(at);
      return way;
    }
    for (const joint of JOINTS[road]) for (const next of [joint.right, joint.left]) if (next && !seen.has(next)) seen.set(next, road);
  }
  return null;
}
