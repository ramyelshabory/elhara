/** Half of the riders the fierce rival gets to first go with him. The others wait for the player. */
export const STEAL_CHANCE = 0.5;
export const rivalWins = (roll = Math.random()) => roll < STEAL_CHANCE;
/** Seconds he spends talking a rider round. The player can still get there first. */
export const TALK_TIME = 1.2;
export const BEAT_PAY = 15;

/** He goes for the first rider the player is heading to, but leaves alone whoever the player is about to reach. */
export function pickPrey(ahead: number[], refused: boolean[]) {
  let index = -1;
  for (let i = 0; i < ahead.length; i++) {
    if (refused[i] || ahead[i]! < 16) continue;
    if (index < 0 || ahead[i]! < ahead[index]!) index = i;
  }
  return index;
}

/** A little faster than the player's own top speed, and never hopeless to catch. */
export const rivalPace = (playerTop: number) => Math.min(17, Math.max(7.2, playerTop * 1.04));
