import { gather, glance, pack, readBackup, swap, unpack, type Bag } from "./move-save.ts";
import { arabic } from "./service-menu.ts";

type Shell = { share?: (text: string) => void };
const words = (bag: Bag) => {
  const { money, drops, fame } = glance(bag);
  return `${arabic(money)} ج | ${arabic(drops)} توصيلة | شهرة ${arabic(fame)}`;
};

/** Takes the progress out as a code, and puts a code from another phone in. Nothing is changed before the player has seen what is inside and said yes. */
export function mountSaveSheet(host: HTMLElement, on: { keep: () => void; /** From here on this page must not write to the save any more. */ freeze: () => void }) {
  const box = document.createElement("div");
  box.className = "notes-sheet save-sheet is-hidden";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "نقل التقدم");
  host.append(box);
  const close = () => {
    box.classList.add("is-hidden");
    box.innerHTML = "";
  };
  const card = (inner: string) => {
    box.innerHTML = `<div class="notes-card">${inner}</div>`;
    box.classList.remove("is-hidden");
    box.querySelector("[data-s='close']")?.addEventListener("click", close);
  };
  const tap = (name: string, act: (button: HTMLButtonElement) => void) => box.querySelector<HTMLButtonElement>(`[data-s='${name}']`)?.addEventListener("click", (event) => act(event.currentTarget as HTMLButtonElement));
  const put = (bag: Bag) => {
    on.freeze();
    try {
      swap(localStorage, bag);
    } catch {
      card("<b>ماقدرناش نحفظ</b><p>مساحة المتصفح مليانة. تقدمك القديم لسه موجود في الكود اللي نسخته.</p><div><button type='button' data-s='close'>ارجع</button></div>");
      return;
    }
    location.reload();
  };

  async function open() {
    on.keep();
    const mine = gather(localStorage);
    const back = readBackup(localStorage);
    const code = await pack(mine);
    card(
      `<b>انقل تقدمك لموبايل تاني</b><p>تقدمك هنا: ${words(mine)}. الكود فيه الفلوس والرتبة والجراج والعقود. التسجيلات بصوتك بتفضل على الموبايل ده.</p>` +
        `<textarea readonly dir="ltr" aria-label="كود التقدم"></textarea>` +
        `<div><button type="button" data-s="copy">انسخ الكود</button><button type="button" data-s="send">ابعته</button></div>` +
        `<p>معاك كود من موبايل تاني؟ الزقه هنا:</p><textarea class="paste" dir="ltr" aria-label="الزق الكود هنا" placeholder="KF1..."></textarea><p class="note" role="status"></p>` +
        `<div><button type="button" data-s="look">شوف اللي في الكود</button>${back ? "<button type='button' data-s='undo'>رجّع اللي كان قبل آخر نقل</button>" : ""}<button type="button" data-s="close">ارجع</button></div>`,
    );
    const own = box.querySelector<HTMLTextAreaElement>("textarea")!;
    const paste = box.querySelector<HTMLTextAreaElement>(".paste")!;
    const note = box.querySelector<HTMLElement>(".note")!;
    own.value = code;
    own.addEventListener("focus", () => own.select());
    tap("copy", async (button) => {
      try {
        await navigator.clipboard.writeText(code);
      } catch {
        own.focus();
        own.select();
        document.execCommand("copy");
      }
      button.textContent = "اتنسخ ✓ ابعته لنفسك";
    });
    tap("send", async () => {
      const shell = (window as unknown as { KefahApp?: Shell }).KefahApp;
      try {
        if (shell?.share) shell.share(code);
        else if (navigator.share) await navigator.share({ text: code });
        else note.textContent = "انسخ الكود والزقه في رسالة لنفسك";
      } catch {
        /* the player changed their mind */
      }
    });
    tap("undo", () => back && ask(back, "اللي كان قبل آخر نقل"));
    tap("look", async () => {
      const bag = await unpack(paste.value);
      if (bag) ask(bag, "اللي في الكود");
      else note.textContent = paste.value.trim() ? "الكود ده ناقص أو مش من اللعبة. انسخه كله تاني من الأول للآخر" : "الزق الكود الأول";
    });
  }

  function ask(bag: Bag, name: string) {
    card(
      `<b>تكمّل على ${name}؟</b><p>${name}: ${words(bag)}</p><p>اللي هنا دلوقتي: ${words(gather(localStorage))}</p><p>اللي هنا هيتبدّل كله، وهنحتفظ بنسخة منه تقدر ترجعها من نفس الصفحة.</p>` +
        `<div><button type="button" data-s="yes">أيوه، بدّل</button><button type="button" data-s="no">لا، ارجع</button></div>`,
    );
    tap("yes", () => put(bag));
    tap("no", () => void open());
  }

  return {
    open: () => void open(),
    back() {
      if (box.classList.contains("is-hidden")) return false;
      close();
      return true;
    },
  };
}
