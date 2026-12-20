import { createContext } from "react";

export interface SavedCtx {
  saved: string[];
  ready: boolean;
  clear: () => void;
  isSaved: (id: string) => boolean;
  toggle: (id: string) => void;
  addMany: (ids: string[]) => string[];
  replaceAll: (ids: string[]) => void;
}

// Keep context identity outside the component module that Fast Refresh replaces.
export const SavedContext = createContext<SavedCtx | null>(null);