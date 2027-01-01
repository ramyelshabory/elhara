/** Everything the player has earned or chosen, as one piece of text that can be carried to another phone. */
const MARK = "KF1";
const MOST = 200_000;

/** What belongs to the player. What belongs to the phone stays on it: picture, heat, faults, and his recordings. */
const KEYS = [
  "hara-profile-v2", "hara-career-v1", "hara-life-v2", "hara-workshop", "hara-fleet", "hara-store", "hara-social-v1", "hara-ratings", "hara-regulars", "hara-rank-seen-v1",
  "hara-tuks", "hara-lanterns", "hara-fuel", "hara-body", "hara-gift", "hara-daily-v1", "hara-open", "hara-coach", "hara-story-v1", "hara-legend-v1",
  "hara-look-v1", "hara-speed", "hara-suv", "hara-haggle", "hara-rival", "hara-laughs",
] as const;
const known = (key: string) => (KEYS as readonly string[]).includes(key) || /^hara-taxi-best-[a-z0-9-]{2,30}$/.test(key);
export type Bag = Record<string, string>;

type Store = Pick<Storage, "length" | "key" | "getItem" | "setItem" | "removeItem">;
export function gather(store: Store): Bag {
  const bag: Bag = {};
  for (let i = 0; i < store.length; i++) {
    const key = store.key(i)!;
    if (known(key)) bag[key] = store.getItem(key)!;
  }
  return bag;
}

/** A number that changes when any letter does, so a code that lost a piece on the way is not taken for a good one. */
function check(text: string) {
  let a = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) a = Math.imul(a ^ text.charCodeAt(i), 0x01000193);
  return (a >>> 0).toString(36);
}

const toText = (bytes: Uint8Array) => {
  let raw = "";
  for (const byte of bytes) raw += String.fromCharCode(byte);
  return btoa(raw).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const toBytes = (text: string) => Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
/** Runs bytes through the packer of the browser, and stops where the result would be too big to be a save. */
async function through(bytes: Uint8Array, by: CompressionStream | DecompressionStream) {
  const reader = new Blob([bytes as BlobPart]).stream().pipeThrough(by as ReadableWritablePair<Uint8Array, BufferSource>).getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > MOST * 4) throw new Error("too big");
    parts.push(value);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }
  return all;
}

export async function pack(bag: Bag): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(bag));
  const small = typeof CompressionStream === "undefined" ? null : await through(bytes, new CompressionStream("deflate-raw"));
  const body = small ? `z${toText(small)}` : `p${toText(bytes)}`;
  return `${MARK}.${body}.${check(body)}`;
}

/** Null for anything that is not a whole code of this game. Messages around it and line breaks inside it do no harm. */
export async function unpack(text: string): Promise<Bag | null> {
  const code = text.slice(0, MOST * 2).replace(/\s+/g, "").match(/KF1\.([zp][\w-]+)\.([a-z0-9]+)/);
  if (!code || check(code[1]!) !== code[2]) return null;
  try {
    const bytes = toBytes(code[1]!.slice(1));
    const plain = code[1]![0] === "z" ? await through(bytes, new DecompressionStream("deflate-raw")) : bytes;
    const raw = JSON.parse(new TextDecoder().decode(plain)) as unknown;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const bag = Object.fromEntries(Object.entries(raw).filter(([key, value]) => known(key) && typeof value === "string" && value.length <= MOST)) as Bag;
    return bag["hara-profile-v2"] || bag["hara-career-v1"] ? bag : null;
  } catch {
    return null;
  }
}

/** What was there before the last time another save was put in its place. */
export const BACKUP_KEY = "hara-before-move";
/** Puts a save in the place of this one, whole, and keeps the one that was there. */
export function swap(store: Store, bag: Bag) {
  const before = gather(store);
  store.setItem(BACKUP_KEY, JSON.stringify(before));
  const lay = (all: Bag) => {
    for (const key of Object.keys(gather(store))) store.removeItem(key);
    for (const [key, value] of Object.entries(all)) store.setItem(key, value);
  };
  try {
    lay(bag);
  } catch (full) {
    // No room for it: everything goes back as it was.
    lay(before);
    throw full;
  }
}
export function readBackup(store: Store): Bag | null {
  try {
    const raw = JSON.parse(store.getItem(BACKUP_KEY) ?? "null") as Bag | null;
    return raw && typeof raw === "object" ? Object.fromEntries(Object.entries(raw).filter(([key, value]) => known(key) && typeof value === "string")) : null;
  } catch {
    return null;
  }
}

/** A few numbers to know a save by: all the money in its purses, the deliveries, and the fame. */
export function glance(bag: Bag) {
  const read = <T>(key: string): Partial<T> => {
    try {
      return (JSON.parse(bag[key] ?? "null") as Partial<T> | null) ?? {};
    } catch {
      return {};
    }
  };
  const whole = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0);
  const { accounts } = read<{ accounts: Record<string, { wallet?: number }> }>("hara-profile-v2");
  const career = read<{ totalDrops: number; reputation: number }>("hara-career-v1");
  return { money: Object.values(accounts ?? {}).reduce((sum, one) => sum + whole(one?.wallet), 0), drops: whole(career.totalDrops), fame: whole(career.reputation) };
}
