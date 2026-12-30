import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { UserButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { LINE_BOOK, linesFor } from "@/game/rider-lines";
import { loadRiderLines, saveRiderLines } from "@/game/line-store";

const VOICE_LABEL = { man: "راجل", woman: "ست", crate: "بضاعة" } as const;

const GROUPS = [
  { title: "وهو بيركب", test: (id: string) => id.startsWith("board-") },
  { title: "مستعجل في السكة", test: (id: string) => id.startsWith("hurry-") },
  { title: "وهو بينزل", test: (id: string) => id.startsWith("drop-") },
  { title: "السواق ضرب نيترو", test: (id: string) => id.startsWith("nitro-") },
  { title: "فرملة جامدة", test: (id: string) => id.startsWith("brake-") },
  { title: "خبطة", test: (id: string) => id.startsWith("hit-") },
  { title: "السماعات عالية", test: (id: string) => id.startsWith("loud-") },
  { title: "سواقة هادية", test: (id: string) => id.startsWith("calm-") },
  { title: "السواق بيعمل انجراف", test: (id: string) => id.startsWith("drift-") },
  { title: "السواق بيغيّر الاتجاه بسرعة", test: (id: string) => id.startsWith("swerve-") },
];

export function LineDesk({ onPack }: { onPack: (pack: Record<string, string[]>) => void }) {
  const { user, isPending } = useCurrentUserState();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const who = user?.id ?? "";

  useEffect(() => {
    if (!who) {
      onPack({});
      setDraft({});
      return;
    }
    let gone = false;
    loadRiderLines()
      .then((pack) => {
        if (gone) return;
        onPack(pack);
        const text: Record<string, string> = {};
        for (const [id, lines] of Object.entries(pack)) text[id] = lines.join("\n");
        setDraft(text);
      })
      .catch(() => undefined);
    return () => {
      gone = true;
    };
  }, [who, onPack]);

  function textFor(id: string) {
    return draft[id] ?? linesFor(id).join("\n");
  }

  async function save() {
    if (!who) return;
    setBusy(true);
    setNote("");
    const pack: Record<string, string[]> = {};
    for (const card of LINE_BOOK) pack[card.id] = textFor(card.id).split("\n");
    try {
      const saved = await saveRiderLines({ data: pack });
      onPack(saved);
      setNote("اتحفظت على حسابك");
    } catch {
      setNote("متحفظتش، ادخل الحساب تاني");
    }
    setBusy(false);
  }

  return (
    <>
      <div className="line-desk pointer-events-none fixed top-2 left-[5.6rem] z-30 flex max-w-[14rem] flex-col items-start gap-1">
        <button
          type="button"
          className="pointer-events-auto rounded-full bg-[#12100e]/85 px-3 py-1 text-sm font-extrabold text-[#f2c14e]"
          onClick={() => setOpen(true)}
        >
          الجمل
        </button>
        {user ? (
          <div className="pointer-events-auto rounded-full bg-[#12100e]/85 px-2 py-0.5 text-[#f7f1e6]">
            <UserButton />
          </div>
        ) : null}
      </div>
      {open ? (
        <div className="fixed inset-0 z-40 overflow-y-auto bg-[#12100e]/92 p-3 text-[#f7f1e6]">
          <div className="mx-auto flex max-w-lg flex-col gap-3 pb-10">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-extrabold">جمل الزباين</h2>
              <button type="button" className="rounded-full bg-[#f2c14e] px-3 py-1 font-extrabold text-[#12100e]" onClick={() => setOpen(false)}>
                ارجع اللعبة
              </button>
            </div>
            <p className="text-sm text-[#e7d3b0]">كل سطر جملة باللهجة المصري. اللي يسجّل حساب يقدر يبدّلها، وتنزل في اللعبة على طول.</p>
            {isPending ? <p>بنشوف الحساب...</p> : null}
            {!isPending && !user ? (
              <Link to="/login" className="rounded-xl bg-[#f2c14e] px-4 py-2 text-center font-extrabold text-[#12100e]">
                سجّل عشان تغيّر الجمل
              </Link>
            ) : null}
            {GROUPS.map((group) => (
              <section key={group.title} className="flex flex-col gap-3">
                <h3 className="sticky top-0 z-10 bg-[#12100e]/95 py-1 text-base font-extrabold text-[#f7f1e6]">{group.title}</h3>
                {LINE_BOOK.filter((card) => group.test(card.id)).map((card) => (
                  <label key={card.id} className="block rounded-2xl border border-[#f2c14e]/30 bg-[#1b1714] p-3">
                    <span className="mb-1 flex items-center justify-between gap-2 text-sm font-extrabold text-[#f2c14e]">
                      {card.situation}
                      <span className="shrink-0 rounded-full bg-[#12100e] px-2 py-0.5 text-xs text-[#e7d3b0]">{VOICE_LABEL[card.voice]}</span>
                    </span>
                    <textarea
                      className="min-h-20 w-full rounded-xl bg-[#12100e] p-2 text-sm read-only:opacity-80"
                      readOnly={!user}
                      value={textFor(card.id)}
                      onChange={(event) => setDraft((prev) => ({ ...prev, [card.id]: event.target.value }))}
                    />
                  </label>
                ))}
              </section>
            ))}
            {user ? (
              <button type="button" disabled={busy} className="sticky bottom-2 rounded-xl bg-[#2f6b3a] px-4 py-3 font-extrabold" onClick={() => void save()}>
                {busy ? "بيتحفظ..." : "احفظ جملتي"}
              </button>
            ) : null}
            {note ? <p className="text-sm text-[#f2c14e]">{note}</p> : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
