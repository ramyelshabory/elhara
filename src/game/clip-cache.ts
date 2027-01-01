/** Sounds kept in memory: an opened line takes a few hundred kilobytes, so only the ones heard last stay. */
export const CLIPS_KEPT = 48;

export function makeClipCache<T>(most = CLIPS_KEPT) {
  const kept = new Map<string, T>();
  return {
    get(name: string) {
      const found = kept.get(name);
      if (found === undefined) return undefined;
      // Back to the end of the line, far from being dropped.
      kept.delete(name);
      kept.set(name, found);
      return found;
    },
    set(name: string, sound: T) {
      kept.delete(name);
      kept.set(name, sound);
      for (const oldest of kept.keys()) {
        if (kept.size <= most) break;
        kept.delete(oldest);
      }
    },
    drop: (name: string) => void kept.delete(name),
    get size() {
      return kept.size;
    },
  };
}
