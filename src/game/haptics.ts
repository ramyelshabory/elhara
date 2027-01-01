/** Small shakes of the phone. Each says one thing, and one switch turns them all off. */
const KEY = "hara-buzz";
const BEATS = { bump: 30, crash: 120, nitro: [16, 44, 16, 44, 16] } as const;
/** A running bottle repeats its light pattern without a gap. */
const NITRO_EVERY = 0.18;

type Buzz = (pattern: number | number[]) => unknown;
const phone = (): Buzz | null => (typeof navigator !== "undefined" && typeof navigator.vibrate === "function" ? (pattern) => navigator.vibrate(pattern) : null);

export function makeHaptics(buzz: Buzz | null = phone()) {
  let on = true;
  try {
    on = localStorage.getItem(KEY) !== "off";
  } catch {
    /* on */
  }
  let wait = 0;
  let busy = 0;
  const shake = (pattern: number | readonly number[]) => {
    if (!on || !buzz) return;
    try {
      buzz(typeof pattern === "number" ? pattern : [...pattern]);
    } catch {
      /* this phone does not shake */
    }
  };
  return {
    possible: !!buzz,
    get on() {
      return on;
    },
    toggle() {
      on = !on;
      try {
        localStorage.setItem(KEY, on ? "on" : "off");
      } catch {
        /* ignore quota */
      }
      if (on) shake(BEATS.bump);
      else buzz?.(0);
    },
    bump() {
      if (busy > 0) return;
      busy = 0.05;
      shake(BEATS.bump);
    },
    crash() {
      busy = 0.25;
      shake(BEATS.crash);
    },
    /** Every step of the game, with the bottle open or closed. */
    update(dt: number, nitro: boolean) {
      busy = Math.max(0, busy - dt);
      wait = nitro ? wait - dt : 0;
      if (!nitro || wait > 0 || busy > 0) return;
      wait = NITRO_EVERY;
      shake(BEATS.nitro);
    },
  };
}
