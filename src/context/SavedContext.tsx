import { useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import { SavedContext as Ctx } from "@/context/saved-context";
import { isKnownPlaceId } from "@/data/cities";
import { isStringArray, readStorage, writeStorage } from "@/lib/storage";
import { trackEvent } from "@/lib/track";

export function SavedProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setSaved([...new Set(readStorage("saved", [], isStringArray))].filter(isKnownPlaceId));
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
  const addMany = (ids: string[]) => {
    const next = [...saved, ...ids.filter((id, i) => !saved.includes(id) && ids.indexOf(id) === i)];
    writeStorage("saved", next);
    setSaved(next);
    return next;
  };
  return <Ctx.Provider value={{ saved, ready, addMany, replaceAll: (ids) => { writeStorage("saved", ids); setSaved(ids); }, clear: () => { writeStorage("saved", []); setSaved([]); }, isSaved: (id) => saved.includes(id), toggle }}>{children}</Ctx.Provider>;
}

export function useSaved() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSaved must be inside SavedProvider");
  return c;
}
