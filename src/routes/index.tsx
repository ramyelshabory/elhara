import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { mountRace } from "@/game/engine";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const race = mountRace(el);
    return () => race.dispose();
  }, []);

  return <div ref={host} className="game-root" />;
}
