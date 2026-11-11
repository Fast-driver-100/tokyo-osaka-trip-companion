import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import { cities } from "@/data/cities";
import { isStringArray, readStorage, writeStorage } from "@/lib/storage";
import { trackEvent } from "@/lib/track";

interface SavedCtx {
  saved: string[];
  ready: boolean;
  clear: () => void;
  isSaved: (id: string) => boolean;
  toggle: (id: string) => void;
}

const Ctx = createContext<SavedCtx | null>(null);

export function SavedProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const ids = new Set(cities.flatMap((city) => city.places.map((place) => place.id)));
    setSaved([...new Set(readStorage("saved", [], isStringArray))].filter((id) => ids.has(id)));
    setReady(true);
  }, []);
  useEffect(() => { if (ready) writeStorage("saved", saved); }, [ready, saved]);
  const toggle = useCallback(
    (id: string) => {
      trackEvent("place_heart", { place_id: id, on: !saved.includes(id) });
      const next = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id];
      writeStorage("saved", next);
      setSaved(next);
    },
    [saved],
  );
  return <Ctx.Provider value={{ saved, ready, clear: () => { writeStorage("saved", []); setSaved([]); }, isSaved: (id) => saved.includes(id), toggle }}>{children}</Ctx.Provider>;
}

export function useSaved() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSaved must be inside SavedProvider");
  return c;
}
