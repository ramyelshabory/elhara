import type { TimeChoice } from "./day-night.ts";
import { DRIVERS, type DriverPreset } from "./profile.ts";
import { WEATHERS, type WeatherId } from "./weather.ts";

export const LOOK_KEY = "hara-look-v1";

/** Shirts any driver may wear instead of his own. */
export const SHIRT_RACK = [
  { color: 0xf1eee6, name: "أبيض" },
  { color: 0x2b2e36, name: "أسود" },
  { color: 0xf08a24, name: "برتقالي" },
] as const;

/** What the player picked on the start screen and had to pick again every time before. */
export type Look = { v: 1; track: string; weather: WeatherId; time: TimeChoice; radio: boolean; shirts: Partial<Record<string, number>> };

export const newLook = (): Look => ({ v: 1, track: "hara", weather: "sunny", time: "cycle", radio: false, shirts: {} });

/** Anything missing, broken or unknown falls back to the plain choice. */
export function readLook(text: string | null, tracks: readonly string[]): Look {
  const look = newLook();
  let raw: Record<string, unknown>;
  try {
    raw = JSON.parse(text ?? "null");
  } catch {
    return look;
  }
  if (!raw || typeof raw !== "object") return look;
  if (typeof raw.track === "string" && tracks.includes(raw.track)) look.track = raw.track;
  if (typeof raw.weather === "string" && Object.hasOwn(WEATHERS, raw.weather)) look.weather = raw.weather as WeatherId;
  if (raw.time === "day" || raw.time === "sunset" || raw.time === "night") look.time = raw.time;
  look.radio = raw.radio === true;
  const shirts = (raw.shirts ?? {}) as Record<string, unknown>;
  for (const { id } of DRIVERS) {
    const shirt = SHIRT_RACK.find((item) => item.color === shirts[id]);
    if (shirt) look.shirts[id] = shirt.color;
  }
  return look;
}

/** The driver in the shirt the player chose for him. */
export const dressed = (driver: DriverPreset, look: Look): DriverPreset => {
  const shirt = look.shirts[driver.id];
  return shirt === undefined ? driver : { ...driver, shirt };
};

/** Every choice of the settings page. Money, stages, the garage and the journeys are not here. */
export const CHOICE_KEYS = [LOOK_KEY, "hara-camera", "hara-gfx", "hara-rival", "hara-sound", "hara-haggle", "hara-bloom", "hara-buzz", "hara-cool", "hara-ramadan"] as const;
