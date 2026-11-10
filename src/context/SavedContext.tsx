import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

interface SavedCtx {
  saved: string[];
  isSaved: (id: string) => boolean;
  toggle: (id: string) => void;
}

const Ctx = createContext<SavedCtx | null>(null);

export function SavedProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<string[]>([]);
  const toggle = useCallback(
    (id: string) => setSaved((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id])),
    [],
  );
  return <Ctx.Provider value={{ saved, isSaved: (id) => saved.includes(id), toggle }}>{children}</Ctx.Provider>;
}

export function useSaved() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSaved must be inside SavedProvider");
  return c;
}
