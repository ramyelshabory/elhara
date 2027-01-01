import { TAKE_MAX, TAKE_RATE, type Failure, type makeRecorder, type Voices } from "./my-voice.ts";
import { LINE_BOOK } from "./rider-lines.ts";
import { arabic } from "./service-menu.ts";
import { clipName } from "./voice-clips.ts";

/** What is heard. Goods do not speak. */
export const SPOKEN = LINE_BOOK.filter((card) => card.voice !== "crate");

const WHY: Record<Failure, string> = {
  none: "مفيش ميكروفون نقدر نسجل منه هنا",
  denied: "اسمح بالميكروفون من إعدادات الموبايل عشان نسجل",
  quiet: "الصوت مش واضح، قرّب من الموبايل وجرّب تاني",
  short: "الجملة قصيرة أوي، جرّب تاني",
  broken: "التسجيل ماكملش، جرّب تاني",
};

type Sound = {
  voices: Voices;
  recorder: ReturnType<typeof makeRecorder>;
  context: () => AudioContext | null;
  play: (clip: string) => void;
  /** Nothing else may be heard while the microphone is open. */
  hush: (on: boolean) => void;
  changed: (clip: string) => void;
};

export const linesPiece = () =>
  "<div data-piece='lines'>" +
  "<label class='line-place'><span>الموقف</span><select></select></label>" +
  "<div class='line-card'><button type='button' data-line='-1' aria-label='الجملة اللي قبلها'>›</button><p><b></b><small></small></p><button type='button' data-line='1' aria-label='الجملة اللي بعدها'>‹</button></div>" +
  "<div class='line-keys'><button type='button' class='choice' data-do='play'>▶ اسمعها</button><button type='button' class='choice line-rec' data-do='rec'><i></i><span></span></button><button type='button' class='choice' data-do='back'>رجّع الأصل</button></div>" +
  "<p class='hint' role='status'></p>" +
  "</div>";

/** One line at a time: hear it, say it yourself, or take the original back. */
export function mountVoiceBoard(menu: HTMLElement, sound: Sound) {
  const box = menu.querySelector<HTMLElement>("[data-piece='lines']")!;
  const place = box.querySelector("select")!;
  const words = box.querySelector("b")!;
  const which = box.querySelector("small")!;
  const note = box.querySelector(".hint")!;
  const key = (name: string) => box.querySelector<HTMLButtonElement>(`[data-do='${name}']`)!;
  const rec = key("rec");
  const back = key("back");
  place.innerHTML = SPOKEN.map((card, i) => `<option value="${i}">${card.situation}</option>`).join("");
  let card = 0;
  let line = 0;
  let busy = false;
  let turn = 0;

  const clip = () => clipName(SPOKEN[card]!.voice, SPOKEN[card]!.lines[line]!);
  const plain = () => {
    const mine = sound.voices.count;
    return mine ? `${mine === 1 ? "جملة واحدة" : mine === 2 ? "جملتين" : `${arabic(mine)} ${mine <= 10 ? "جمل" : "جملة"}`} بصوتك | التسجيل على موبايلك بس` : "صوتك هيتسمع من الزبون | التسجيل على موبايلك بس";
  };
  const paint = (said = plain()) => {
    const lines = SPOKEN[card]!.lines;
    const own = sound.voices.has(clip());
    place.value = String(card);
    place.disabled = busy;
    words.textContent = lines[line]!;
    which.textContent = `${own ? "بصوتك انت" : "صوت اللعبة"} | ${arabic(line + 1)} من ${arabic(lines.length)}`;
    box.querySelectorAll<HTMLButtonElement>("[data-line]").forEach((el) => (el.disabled = busy || lines.length < 2));
    key("play").disabled = busy;
    back.disabled = busy || !own;
    rec.classList.toggle("is-on", busy);
    rec.querySelector("span")!.textContent = busy ? "■ خلصت" : own ? "● سجّل تاني" : "● سجّل بصوتك";
    note.textContent = said;
  };

  async function record() {
    const ctx = sound.context();
    if (!ctx || !sound.recorder.possible()) return paint(WHY.none);
    const mine = ++turn;
    const target = clip();
    busy = true;
    paint("ثانية واحدة...");
    sound.hush(true);
    const made = await sound.recorder.record(
      ctx,
      () => {
        rec.classList.add("is-live");
        paint(`اتكلم دلوقتي | قدامك ${arabic(TAKE_MAX)} ثواني`);
      },
      () => mine === turn,
    );
    sound.hush(false);
    busy = false;
    rec.classList.remove("is-live");
    // The player has left the page or the game: what was heard is thrown away.
    if (mine !== turn) return paint();
    if (typeof made === "string") return paint(WHY[made]);
    const kept = await sound.voices.keep({ clip: target, rate: TAKE_RATE, pcm: made, at: Date.now() });
    sound.changed(target);
    paint(kept ? "تمام، الزبون هيقولها بصوتك" : "مفيش مساحة كفاية على الموبايل");
    if (kept) sound.play(target);
  }

  place.addEventListener("change", () => {
    card = Number(place.value) || 0;
    line = 0;
    paint();
  });
  box.querySelectorAll<HTMLButtonElement>("[data-line]").forEach((el) =>
    el.addEventListener("click", () => {
      const count = SPOKEN[card]!.lines.length;
      line = (line + Number(el.dataset.line) + count) % count;
      paint();
    }),
  );
  key("play").addEventListener("click", () => sound.play(clip()));
  rec.addEventListener("click", () => {
    if (sound.recorder.on) sound.recorder.stop();
    else if (!busy) void record();
  });
  back.addEventListener("click", () => {
    const old = clip();
    void sound.voices.drop(old).then(() => {
      sound.changed(old);
      paint("رجعت لصوت اللعبة");
      sound.play(old);
    });
  });
  void sound.voices.ready.then(() => paint());
  paint();
  return {
    /** Leaving the page closes the microphone. */
    leave() {
      if (!busy) return;
      turn += 1;
      sound.recorder.stop();
    },
  };
}
