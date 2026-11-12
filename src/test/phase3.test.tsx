import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import { SavedProvider, useSaved } from "@/context/SavedContext";
import { cities } from "@/data/cities";
import { editItinerary, dayTimeline } from "@/lib/itinerary";
import { hydrateDays, makeItineraryState, savedChanged, validItineraryState } from "@/lib/itinerary-state";
import { isStringArray, readStorage, writeStorage } from "@/lib/storage";
import { trackEvent, initializeAnalytics } from "@/lib/track";

afterEach(() => { vi.restoreAllMocks(); window.localStorage.clear(); window.dataLayer = []; });
const places = cities.find((city) => city.id === "osaka")?.places ?? [];
const day = [{ city: "osaka", places: places.slice(0, 3) }, { city: "osaka", places: [] }];

describe("Phase 3 persistence and editing", () => {
  it("restores saved hearts and keeps them after remount", async () => {
    window.localStorage.setItem("jwalk:saved", JSON.stringify(["os-castle"]));
    const first = renderHook(useSaved, { wrapper: SavedProvider });
    await waitFor(() => expect(first.result.current.ready).toBe(true));
    expect(first.result.current.saved).toEqual(["os-castle"]);
    act(() => first.result.current.toggle("os-dotonbori"));
    first.unmount();
    const second = renderHook(useSaved, { wrapper: SavedProvider });
    await waitFor(() => expect(second.result.current.saved).toEqual(["os-castle", "os-dotonbori"]));
    act(() => second.result.current.clear());
    expect(JSON.parse(window.localStorage.getItem("jwalk:saved") ?? "null")).toEqual([]);
    second.unmount();
  });
  it("falls back when every storage read or write throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    expect(readStorage("saved", ["os-castle"], isStringArray)).toEqual(["os-castle"]);
    expect(() => writeStorage("saved", [])).not.toThrow();
  });
  it("rejects malformed settings and restores edited itinerary and all settings", () => {
    const state = makeItineraryState(["os-castle", "os-dotonbori"], 4, "loose", "11:30");
    const firstDay = state.itinerary[0];
    if (!firstDay) throw new Error("Missing itinerary day");
    firstDay.placeIds = [];
    writeStorage("itinerary", state);
    const restored = readStorage("itinerary", makeItineraryState([]), validItineraryState);
    expect(restored).toEqual(state);
    expect(hydrateDays(restored).map((day) => day.places.map((place) => place.id))).toEqual([["os-castle"]]);
    expect(validItineraryState({ ...state, start: "25:00" })).toBe(false);
    expect(validItineraryState({ ...state, days: 6 })).toBe(false);
  });
  it("moves up and down without mutating original days", () => {
    const down = editItinerary(day, 0, 0, "down");
    expect(down[0]?.places.map((p) => p.id)).toEqual(["os-dotonbori", "os-castle", "os-tsutenkaku"]);
    expect(editItinerary(down, 0, 1, "up")[0]?.places.map((p) => p.id)).toEqual(day[0]?.places.map((p) => p.id));
    expect(day[0]?.places[0]?.id).toBe("os-castle");
  });
  it("moves a place to another day exactly once and supports deletion", () => {
    const moved = editItinerary(day, 0, 0, 1);
    expect(moved[1]?.places.map((p) => p.id)).toEqual(["os-castle"]);
    expect(moved[0]?.places.map((p) => p.id)).toEqual(["os-dotonbori", "os-tsutenkaku"]);
    expect(editItinerary(moved, 1, 0, "delete")).toHaveLength(1);
  });
  it("recalculates exact 25-minute transfers after reorder and deletion", () => {
    expect(dayTimeline(editItinerary(day, 0, 0, "down")[0]?.places ?? [], "09:00").map((p) => p.from)).toEqual(["09:00", "10:25", "12:20"]);
    expect(dayTimeline(editItinerary(day, 0, 0, "delete")[0]?.places ?? [], "09:00").map((p) => p.from)).toEqual(["09:00", "10:25"]);
  });
  it("detects saved changes without treating a new order as a change", () => {
    expect(savedChanged(["os-castle"], ["os-dotonbori"])).toBe(true);
    expect(savedChanged([], ["os-castle"])).toBe(true);
    expect(savedChanged(["os-castle", "os-dotonbori"], ["os-dotonbori", "os-castle"])).toBe(false);
  });
  it("tracks event parameters and loads no GA script with an empty ID", () => {
    trackEvent("place_heart", { place_id: "os-castle", on: true });
    expect(window.dataLayer?.at(-1)).toEqual({ event: "place_heart", place_id: "os-castle", on: true });
    initializeAnalytics();
    expect(document.getElementById("jwalk-ga")).toBeNull();
  });
});