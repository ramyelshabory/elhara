import type { RiderVoice } from "./rider-lines.ts";

/** A short stable name for a recorded line. The same text always gives the same file. */
export function clipName(voice: RiderVoice, text: string) {
  let hash = 2166136261;
  for (const char of `${voice}|${text.trim()}`) hash = Math.imul(hash ^ char.codePointAt(0)!, 16777619) >>> 0;
  return `${voice}-${hash.toString(36)}`;
}

/** Recorded lines found in public/voices. A line that is not here is read by the phone's own voice. */
export const CLIPS: ReadonlySet<string> = new Set<string>([]);
