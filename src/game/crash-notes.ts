/** What went wrong, kept on the phone. Nothing leaves it unless the player presses send. */
export const NOTES_KEY = "hara-notes";
export const RUN_KEY = "hara-running";
export const GAME_VERSION = "67";
const NOTES_MAX = 10;

export type Note = { at: string; what: string; where: string; doing: string; times: number };

const cut = (text: unknown, most: number) => String(text ?? "").replace(/\s+/g, " ").trim().slice(0, most);

/** The same trouble again only raises its count. */
export function addNote(notes: readonly Note[], note: { what: unknown; where?: unknown; doing: string }, now = new Date()): Note[] {
  const what = cut(note.what, 200) || "خطأ غير معروف";
  // Only file names and lines are useful, and addresses are nobody's business.
  const where = cut(String(note.where ?? "").replace(/(?:https?|blob|data):[^\s)]*\/([^\s/)]*)/g, "$1"), 300);
  const old = notes.find((item) => item.what === what && item.where === where);
  const next = { at: now.toISOString().slice(0, 16).replace("T", " "), what, where, doing: cut(note.doing, 60), times: (old?.times ?? 0) + 1 };
  return [next, ...notes.filter((item) => item !== old)].slice(0, NOTES_MAX);
}

export function readNotes(raw: string | null): Note[] {
  try {
    const list: unknown = JSON.parse(raw || "[]");
    if (!Array.isArray(list)) return [];
    return list
      .filter((item): item is Note => !!item && typeof item === "object" && typeof (item as Note).what === "string")
      .slice(0, NOTES_MAX)
      .map((item) => ({ at: cut(item.at, 16), what: cut(item.what, 200), where: cut(item.where, 300), doing: cut(item.doing, 60), times: Math.max(1, Math.round(Number(item.times)) || 1) }));
  } catch {
    return [];
  }
}

/** Exactly what is sent, shown to the player before it goes. */
export function reportText(notes: readonly Note[], phone: Record<string, string | number>) {
  const facts = Object.entries(phone).map(([name, value]) => `${name}: ${value}`);
  const lines = notes.map((note) => [`- ${note.at} UTC ×${note.times} [${note.doing}]`, `  ${note.what}`, note.where && `  ${note.where}`].filter(Boolean).join("\n"));
  return ["EL Kafa7ty report", ...facts, "", ...(lines.length ? lines : ["- no errors recorded"])].join("\n");
}
