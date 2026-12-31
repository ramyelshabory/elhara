/** Slows speech down without changing its pitch. Played back faster by the same amount, it becomes another person. */
export function stretchVoice(input: Float32Array, sampleRate: number, factor: number): Float32Array {
  if (Math.abs(factor - 1) < 0.01 || input.length < sampleRate * 0.08) return input;
  const frame = Math.round(sampleRate * 0.036);
  const hop = frame >> 1;
  const reach = Math.round(sampleRate * 0.009);
  const out = new Float32Array(Math.ceil(input.length * factor) + frame);
  const window = Float32Array.from({ length: frame }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / frame));
  let follow = 0;
  for (let at = 0; at + frame < out.length; at += hop) {
    const want = Math.round(at / factor);
    if (want + frame + reach >= input.length) break;
    let best = want;
    if (at > 0) {
      // Of the nearby cuts, take the one that carries on the wave we were in.
      let top = -Infinity;
      for (let shift = -reach; shift <= reach; shift += 3) {
        const from = want + shift;
        if (from < 0) continue;
        let match = 0;
        for (let i = 0; i < hop; i += 4) match += (input[from + i] ?? 0) * (input[follow + i] ?? 0);
        if (match > top) {
          top = match;
          best = from;
        }
      }
    }
    for (let i = 0; i < frame; i++) out[at + i]! += (input[best + i] ?? 0) * window[i]!;
    follow = best + hop;
  }
  return out.subarray(0, Math.ceil(input.length * factor));
}

const PITCHES = [0.8, 0.86, 0.92, 1, 1.07, 1.14, 1.22];
/** Two voices closer than this sound like one person. */
export const VOICE_GAP = 0.13;

/** Everybody keeps their own voice, and nobody of the driver's gender sounds like the driver. */
export function personPitch(name: string, driverPitch: number | null) {
  let sum = 7;
  for (const char of name) sum = (sum * 31 + char.codePointAt(0)!) % 9973;
  const free = driverPitch === null ? PITCHES : PITCHES.filter((pitch) => Math.abs(pitch / driverPitch - 1) >= VOICE_GAP);
  return free[sum % free.length]!;
}
