/** Lines said in the player's own voice. They are kept on this phone and the game sends them nowhere. */
export const TAKE_RATE = 24_000;
export const TAKE_MAX = 5;
const SHORTEST = 0.4;
/** Everything under this share of full volume counts as silence. */
const QUIET = 0.008;
const MARGIN = 0.08;
/** How loud the recorded lines of the game are, on average. */
const LEVEL = 0.126;
const PEAK = 0.89;

export type Take = { clip: string; rate: number; pcm: Int16Array; at: number };
export type Shaped = { ok: true; pcm: Int16Array } | { ok: false; why: "quiet" | "short" };

/** Fewer samples a second, each the mean of the ones it stands for. */
export function toRate(input: Float32Array, from: number, to: number): Float32Array {
  if (from <= to) return input;
  const step = from / to;
  const out = new Float32Array(Math.floor(input.length / step));
  for (let i = 0; i < out.length; i++) {
    const a = Math.floor(i * step);
    const b = Math.max(a + 1, Math.floor((i + 1) * step));
    let sum = 0;
    for (let k = a; k < b; k++) sum += input[k] ?? 0;
    out[i] = sum / (b - a);
  }
  return out;
}

/** Cuts the silence off both ends and brings the voice to the volume of the other lines. */
export function shapeTake(input: Float32Array, rate: number): Shaped {
  // A short window, so that one click is not taken for a voice.
  const size = Math.round(rate * 0.02);
  let first = -1;
  let last = -1;
  for (let a = 0; a + size <= input.length; a += size) {
    let sum = 0;
    for (let i = a; i < a + size; i++) sum += input[i]! * input[i]!;
    if (Math.sqrt(sum / size) < QUIET) continue;
    if (first < 0) first = a;
    last = a + size;
  }
  if (first < 0) return { ok: false, why: "quiet" };
  if (last - first < rate * SHORTEST) return { ok: false, why: "short" };
  const edge = Math.round(rate * MARGIN);
  const voice = input.subarray(Math.max(0, first - edge), Math.min(input.length, last + edge, Math.max(0, first - edge) + rate * TAKE_MAX));
  let sum = 0;
  let top = 0;
  for (const one of voice) {
    sum += one * one;
    top = Math.max(top, Math.abs(one));
  }
  const gain = Math.min(LEVEL / Math.sqrt(sum / voice.length), PEAK / top);
  const fade = Math.min(Math.round(rate * 0.015), voice.length >> 1);
  const pcm = new Int16Array(voice.length);
  for (let i = 0; i < voice.length; i++) {
    const soft = Math.min(1, i / fade, (voice.length - 1 - i) / fade);
    pcm[i] = Math.round(voice[i]! * gain * soft * 32767);
  }
  return { ok: true, pcm };
}

const wait = <T>(ask: IDBRequest<T>) =>
  new Promise<T>((done, fail) => {
    ask.onsuccess = () => done(ask.result);
    ask.onerror = () => fail(ask.error);
  });

/** The player's own lines. Without storage on this phone it stays empty and the game speaks as it always did. */
export function openVoices() {
  const names = new Set<string>();
  let base: Promise<IDBDatabase> | null = null;
  const open = () =>
    (base ??= new Promise<IDBDatabase>((done, fail) => {
      const ask = indexedDB.open("kefah-voices", 1);
      ask.onupgradeneeded = () => ask.result.createObjectStore("takes", { keyPath: "clip" });
      ask.onsuccess = () => done(ask.result);
      ask.onerror = () => fail(ask.error);
    }));
  const store = async (mode: IDBTransactionMode) => (await open()).transaction("takes", mode).objectStore("takes");
  const ready = (async () => {
    try {
      for (const key of await wait((await store("readonly")).getAllKeys())) names.add(String(key));
    } catch {
      /* no storage: the original lines */
    }
  })();
  return {
    ready,
    has: (clip: string) => names.has(clip),
    get count() {
      return names.size;
    },
    async get(clip: string): Promise<Take | null> {
      try {
        const take = (await wait((await store("readonly")).get(clip))) as Take | undefined;
        return take?.pcm instanceof Int16Array && take.pcm.length > 0 && take.rate > 0 ? take : null;
      } catch {
        return null;
      }
    },
    /** False when the phone has no room for it. */
    async keep(take: Take) {
      try {
        await wait((await store("readwrite")).put(take));
        names.add(take.clip);
        void navigator.storage?.persist?.().catch(() => undefined);
        return true;
      } catch {
        return false;
      }
    },
    async drop(clip: string) {
      names.delete(clip);
      try {
        await wait((await store("readwrite")).delete(clip));
      } catch {
        /* it is not played any more in any case */
      }
    },
  };
}
export type Voices = ReturnType<typeof openVoices>;

export type Failure = "none" | "denied" | "quiet" | "short" | "broken";

/** Listens once. The microphone is open only between `start` and the end of the line. */
export function makeRecorder() {
  let stopNow: (() => void) | null = null;
  return {
    possible: () => typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia,
    get on() {
      return !!stopNow;
    },
    stop: () => stopNow?.(),
    /** `heard` is called when the microphone is really open. */
    async record(ctx: AudioContext, heard: () => void, still: () => boolean): Promise<Int16Array | Failure> {
      let mic: MediaStream;
      try {
        // Echo control would turn the phone to its call mode, where everything else gets quiet.
        mic = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: true, autoGainControl: true } });
      } catch (error) {
        return error instanceof DOMException && (error.name === "NotAllowedError" || error.name === "SecurityError") ? "denied" : "none";
      }
      const close = () => mic.getTracks().forEach((track) => track.stop());
      if (!still()) {
        close();
        return "broken";
      }
      try {
        const type = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"].find((item) => MediaRecorder.isTypeSupported(item));
        const tape = new MediaRecorder(mic, type ? { mimeType: type } : undefined);
        const parts: Blob[] = [];
        tape.ondataavailable = (event) => parts.push(event.data);
        const over = new Promise<void>((done, fail) => {
          tape.onstop = () => done();
          tape.onerror = () => fail(new Error("recorder"));
        });
        const stop = () => tape.state !== "inactive" && tape.stop();
        stopNow = stop;
        tape.start();
        heard();
        const limit = setTimeout(stop, TAKE_MAX * 1000);
        await over.finally(() => clearTimeout(limit));
        close();
        const sound = await ctx.decodeAudioData(await new Blob(parts, { type: tape.mimeType }).arrayBuffer());
        const shaped = shapeTake(toRate(sound.getChannelData(0), sound.sampleRate, TAKE_RATE), Math.min(sound.sampleRate, TAKE_RATE));
        return shaped.ok ? shaped.pcm : shaped.why;
      } catch {
        return "broken";
      } finally {
        stopNow = null;
        close();
      }
    },
  };
}
