import { DUCK, RADIO_LINES, RADIO_NAMES, SONGS, makeProgramme, radioClip, type Heard, type Place, type RadioMode, type Say } from "./radio.ts";

const KEY = "hara-laughs";
const MUSIC = { host: 0.3, songs: 0.5 } as const;
/** Music between two things he says, in seconds. */
const REST = 4.5;
/** One song plays this many times before the next. */
const ROUNDS = 2;

type Sources = {
  context: () => AudioContext | null;
  out: (ctx: AudioContext) => AudioNode;
  place: () => Place;
  /** True while someone in the game is speaking. */
  talking: () => boolean;
  hidden: () => boolean;
};

/** Plays the music and the presenter, and shows his words in a strip for whoever has the sound off. */
export function mountRadio(host: HTMLElement, from: Sources) {
  const strip = document.createElement("div");
  strip.className = "radio-strip is-hidden";
  strip.innerHTML = `<b>📻 ${RADIO_NAMES.host}</b><span></span>`;
  host.append(strip);
  const words = strip.querySelector("span")!;
  const title = strip.querySelector("b")!;

  let kept: Heard | undefined;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Heard> | null;
    if (Array.isArray(saved?.jokes) && Array.isArray(saved.riddles)) kept = { jokes: saved.jokes, riddles: saved.riddles, facts: Array.isArray(saved.facts) ? saved.facts : [] };
  } catch {
    /* a new round */
  }
  const show = makeProgramme(kept);

  const files = new Map<string, Promise<AudioBuffer | null>>();
  /** The sounds lie beside the page and come only when they are needed. */
  const load = (ctx: AudioContext, name: string) => {
    let sound = files.get(name);
    if (!sound) {
      sound = fetch(`radio/${name}.mp3`)
        .then((answer) => (answer.ok ? answer.arrayBuffer() : Promise.reject(new Error(String(answer.status)))))
        .then((data) => ctx.decodeAudioData(data))
        .catch(() => null);
      files.set(name, sound);
      // A presenter's line is kept only until it was said.
      if (files.size > 9) for (const old of files.keys()) if (!SONGS.includes(old as (typeof SONGS)[number])) { files.delete(old); break; }
    }
    return sound;
  };

  let music: GainNode | null = null;
  let voice: GainNode | null = null;
  let song: AudioBufferSourceNode | null = null;
  let said: AudioBufferSourceNode | null = null;
  let songNo = Math.floor(Math.random() * SONGS.length);
  let asking = false;
  let queue: Say[] = [];
  /** Seconds left to think about the riddle that was just asked. */
  let thinking = 0;
  let pause = 0;
  let rest = 1.2;
  let left = 0;
  let waiting = 0;
  let turn = 0;
  /** News waits for the sentence on the air, and goes before the next joke. */
  const news: string[] = [];
  let on: RadioMode = "off";

  const stop = (source: AudioBufferSourceNode | null) => {
    if (!source) return;
    source.onended = null;
    try {
      source.stop();
    } catch {
      /* already over */
    }
  };
  const wire = (ctx: AudioContext) => {
    if (music && music.context === ctx) return;
    music = ctx.createGain();
    music.gain.value = 0;
    music.connect(from.out(ctx));
    // A small car speaker: no deep notes and no sharp ones.
    const low = ctx.createBiquadFilter();
    low.type = "highpass";
    low.frequency.value = 230;
    const high = ctx.createBiquadFilter();
    high.type = "lowpass";
    high.frequency.value = 5200;
    voice = ctx.createGain();
    voice.gain.value = 1;
    low.connect(high).connect(voice).connect(from.out(ctx));
    voice.channelCount = 1;
    speaker = low;
  };
  let speaker: BiquadFilterNode | null = null;

  const play = (ctx: AudioContext) => {
    if (song || asking) return;
    asking = true;
    void load(ctx, SONGS[songNo]!).then((buffer) => {
      asking = false;
      if (!buffer || on === "off" || !music || song) return;
      song = ctx.createBufferSource();
      song.buffer = buffer;
      song.loop = true;
      song.connect(music);
      song.onended = () => {
        song = null;
        songNo = (songNo + 1) % SONGS.length;
      };
      song.start();
      song.stop(ctx.currentTime + buffer.duration * ROUNDS);
    });
  };

  const hush = () => {
    turn++;
    stop(said);
    said = null;
    left = 0;
    waiting = 0;
    thinking = pause = 0;
    queue = [];
    strip.classList.add("is-hidden");
  };

  const say = ({ text, think, label }: Say) => {
    words.textContent = text;
    title.textContent = label ? `${label === "معلومة" ? "💡" : "✅"} ${label}` : think ? "🤔 فزورة" : `📻 ${RADIO_NAMES.host}`;
    pause = think ?? 0;
    strip.classList.toggle("is-hidden", from.hidden());
    // Time to read it, if no sound comes.
    left = 1.8 + text.length * 0.072;
    const ctx = from.context();
    if (!ctx || ctx.state !== "running") return;
    const mine = ++turn;
    waiting = 2.5;
    void load(ctx, radioClip(text)).then((buffer) => {
      if (mine !== turn) return;
      waiting = 0;
      if (!buffer || !speaker) return;
      said = ctx.createBufferSource();
      said.buffer = buffer;
      // A little higher and quicker than any driver in the game.
      said.playbackRate.value = 1.04;
      said.connect(speaker);
      said.start();
      left = buffer.duration / 1.04 + 0.45;
    });
  };

  return {
    lines: RADIO_LINES.length,
    announce(text: string) {
      if (!news.includes(text)) news.push(text);
    },
    /** Called every frame. `mode` is off when the game is paused or over. */
    update(dt: number, mode: RadioMode) {
      const ctx = from.context();
      if (mode !== on) {
        if (mode !== "host") hush();
        if (mode === "off") {
          stop(song);
          song = null;
        }
        if (mode === "host") rest = 1;
        on = mode;
      }
      if (ctx) wire(ctx);
      if (mode === "off") {
        if (ctx && music) music.gain.value = 0;
        return;
      }
      if (ctx && ctx.state === "running") play(ctx);
      const speaking = left > 0;
      if (ctx && music && voice) {
        const level = MUSIC[mode] * (speaking ? DUCK : from.talking() ? 0.5 : 1);
        music.gain.setTargetAtTime(level, ctx.currentTime, speaking ? 0.08 : 0.3);
        // The people in the car come first.
        voice.gain.setTargetAtTime(from.talking() ? 0.35 : 1, ctx.currentTime, 0.08);
      }
      if (mode !== "host") return;
      if (waiting > 0) {
        waiting -= dt;
        return;
      }
      if (thinking > 0) {
        thinking -= dt;
        if (thinking > 0) return;
      }
      if (speaking) {
        left -= dt;
        if (left > 0) return;
        if (pause > 0) {
          thinking = pause;
          pause = 0;
          return;
        }
        if (!queue.length) {
          strip.classList.add("is-hidden");
          rest = REST;
          return;
        }
      }
      if (queue.length) {
        say(queue.shift()!);
        return;
      }
      if (news.length && !from.talking()) {
        say({ text: news.shift()! });
        return;
      }
      rest -= dt;
      if (rest > 0 || from.talking()) return;
      queue = show.next(from.place());
      try {
        localStorage.setItem(KEY, JSON.stringify(show.left()));
      } catch {
        /* ignore quota */
      }
      for (const next of queue.slice(1)) if (ctx) void load(ctx, radioClip(next.text));
      say(queue.shift()!);
    },
    state: () => ({ mode: on, text: words.textContent, shown: !strip.classList.contains("is-hidden"), left, music: music?.gain.value ?? 0, song: !!song }),
  };
}
