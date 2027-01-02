import type { RideAccountKey } from "./profile.ts";
import type { LinkedRoad } from "./junction.ts";
import { fitsTunnel } from "./tunnel.ts";

/** Rules of the two roads outside the city: the dirt track by the canal, and the desert road to Alexandria. */

/** The wooden bridges of the track, as shares of the lap, and half of their length in meters. */
export const PLANKS = [0.233, 0.467] as const;
export const PLANK_HALF = 4;
/** The mud begins here inside the left edge, and the bank ends here outside it. */
const MUD = 1.3;
export const BANK = 0.9;

export const onPlanks = (s: number, length: number, margin = 0) => PLANKS.some((share) => Math.abs((((s - length * share) % length) + length * 1.5) % length - length / 2) < PLANK_HALF + margin);

/** What is left of the grip: less on dirt, and much less on the wet edge by the water. */
export const dirtGrip = (side: number, half: number, planks: boolean) => (planks ? 1 : side < -half + MUD ? 0.65 : 0.85);
/** Past the bank there is only water. The rails of a bridge hold. */
export const inCanal = (side: number, half: number, planks: boolean) => !planks && side < -half - BANK;

export const CANAL_BODY = 6;
export const CANAL_TOW = 25;
export const DIRT_FARE = 1.2;
/** Far from any pump the tank lasts a little longer, so one fill reaches the next kiosk. */
export const WILD_SAVING: Partial<Record<string, number>> = { ezba: 0.8, desert: 0.75 };

/** The track and its bridges are too narrow for these. */
const TOO_WIDE: readonly RideAccountKey[] = ["bus", "micro", "car"];
export const fitsRoad = (road: string, ride: RideAccountKey) => (road === "azhar" ? fitsTunnel(ride) : road !== "ezba" || !TOO_WIDE.includes(ride));
export const wayFits = (way: readonly LinkedRoad[], ride: RideAccountKey) => way.every((road) => fitsRoad(road, ride));

/** The gates where the desert road is paid for, and the cameras after them, as shares of the lap. */
export const TOLLS = [0.09, 0.58] as const;
export const RADARS = [0.3, 0.77] as const;
export const TOLL_CARD = 10;
export const RADAR_FINE = 30;
/** Kilometers an hour, as the vehicle feels at full game speed. */
export const RADAR_LIMIT = 35;
export const caught = (feltMetersPerSecond: number) => Math.round(feltMetersPerSecond * 3.6) > RADAR_LIMIT;
/** The gate or camera that was passed between two moments, if any. */
export function passedMark(before: number, after: number, shares: readonly number[], length: number): number {
  return shares.findIndex((share) => {
    const wrap = (s: number) => ((((s - share * length) % length) + length * 1.5) % length) - length / 2;
    const [a, b] = [wrap(before), wrap(after)];
    return a < 0 && b >= 0 && b - a < 20;
  });
}
