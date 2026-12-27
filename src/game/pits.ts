import { SHIFT_MAX } from "./fare-rules.ts";

/** A service strip sits on the course every 150 meters. */
export const STATION_GAP = 150;

export function stationMarks(length: number) {
  const marks: number[] = [];
  for (let s = 48; s < length - 24; s += STATION_GAP) marks.push(s);
  if (!marks.length && length > 60) marks.push(Math.min(48, Math.round(length * 0.4)));
  return marks;
}

/** Bays of one strip, in meters after the mark. */
export const BAY_OFFSETS = [0, 8, 16] as const;

/** True where a street cart would stand on a service bay. */
export function onServiceBay(s: number, length: number, margin = 5) {
  const last = BAY_OFFSETS[BAY_OFFSETS.length - 1]!;
  return stationMarks(length).some((mark) => s > mark - margin && s < mark + last + margin);
}

/** Index of the next bay in the driving direction. A bay just passed still counts. */
export function nextBay(along: number, bays: number[], length: number, grace = 6) {
  let index = -1;
  let best = Infinity;
  bays.forEach((s, i) => {
    let ahead = (((s - along) % length) + length) % length;
    if (ahead > length - grace) ahead = length - ahead;
    if (ahead < best) {
      best = ahead;
      index = i;
    }
  });
  return index;
}

export const SUPPLIES = [
  { id: "coffee", name: "قهوة", price: 12, seconds: 10, fuel: 0, body: 0, shout: "قهوة +١٠ ثواني" },
  { id: "oil", name: "زيت", price: 18, seconds: 0, fuel: 0, body: 22, shout: "زيت +٢٢ حالة" },
  { id: "tire", name: "كاوتش", price: 28, seconds: 0, fuel: 8, body: 35, shout: "كاوتش جديد" },
] as const;

export type SupplyId = (typeof SUPPLIES)[number]["id"];

export type Rig = {
  wallet: number;
  shiftLeft: number;
  shiftElapsed: number;
  fuel: number;
  condition: number;
};

export function quoteSupply(rig: Rig, id: string) {
  const item = SUPPLIES.find((entry) => entry.id === id);
  if (!item) return { ok: false, need: 0, shout: "", ...rig };
  if (rig.wallet < item.price) return { ok: false, need: item.price - rig.wallet, shout: "", ...rig };
  const room = Math.max(0, SHIFT_MAX - rig.shiftElapsed - rig.shiftLeft);
  const gained = Math.min(item.seconds, room);
  if (item.seconds > 0 && gained <= 0 && item.fuel === 0 && item.body === 0) {
    return { ok: false, need: 0, shout: "الوقت مكتمل", ...rig };
  }
  return {
    ok: true,
    need: 0,
    shout: item.shout,
    wallet: rig.wallet - item.price,
    shiftLeft: rig.shiftLeft + gained,
    shiftElapsed: rig.shiftElapsed,
    fuel: Math.min(100, rig.fuel + item.fuel),
    condition: Math.min(100, rig.condition + item.body),
  };
}
