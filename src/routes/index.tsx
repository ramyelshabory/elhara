import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef } from "react";
import { LineDesk } from "@/components/line-desk";
import { mountRace } from "@/game/engine";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const host = useRef<HTMLDivElement>(null);
  const race = useRef<{ dispose: () => void; setLines: (pack: unknown) => void } | null>(null);
  const apply = useCallback((pack: Record<string, string[]>) => {
    race.current?.setLines(pack);
  }, []);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    race.current = mountRace(el);
    return () => {
      race.current?.dispose();
      race.current = null;
    };
  }, []);

  return (
    <>
      <div ref={host} className="game-root" />
      <LineDesk onPack={apply} />
    </>
  );
}
