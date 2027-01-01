/** How fast every vehicle in the game goes. The fast one is what the game was made with, and each of the others is a fifth slower than the one above it. */
export const TEMPOS = [
  { id: "fast", name: "سريعة", pace: 1 },
  { id: "mid", name: "متوسطة", pace: 0.8 },
  { id: "calm", name: "هادية", pace: 0.64 },
] as const;
export type Tempo = (typeof TEMPOS)[number]["id"];
export const TEMPO_KEY = "hara-speed";
export const readTempo = (text: string | null): Tempo => TEMPOS.find((item) => item.id === text)?.id ?? "fast";
export const paceOf = (tempo: Tempo) => TEMPOS.find((item) => item.id === tempo)!.pace;

/** Slower vehicles get more time for the same road. */
export const clockAt = (seconds: number, pace: number) => Math.round(seconds / pace);
/** And they are asked for less money in the same shift. */
export const targetAt = (money: number, pace: number) => Math.round((money * pace) / 10) * 10;
