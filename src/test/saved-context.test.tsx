import * as React from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import * as contextModule from "@/context/saved-context";
import { SavedProvider } from "@/context/SavedContext";

afterEach(() => {
  vi.doUnmock("react");
  vi.doUnmock("@/context/saved-context");
  window.localStorage.clear();
});

it("keeps saved consumers connected when the component module refreshes", async () => {
  window.localStorage.setItem("jwalk:saved", JSON.stringify(["os-castle"]));
  // Simulate replacing the component module while React and its context dependency stay mounted.
  vi.resetModules();
  vi.doMock("react", () => React);
  vi.doMock("@/context/saved-context", () => contextModule);
  const refreshed = await import("@/context/SavedContext");
  const hook = renderHook(refreshed.useSaved, { wrapper: SavedProvider });
  try {
    await waitFor(() => expect(hook.result.current.ready).toBe(true));
    expect(hook.result.current.saved).toEqual(["os-castle"]);
    act(() => hook.result.current.toggle("os-dotonbori"));
    expect(hook.result.current.saved).toEqual(["os-castle", "os-dotonbori"]);
  } finally {
    hook.unmount();
  }
});