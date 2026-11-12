import { describe, expect, it } from "vitest";
import { cities, type Place } from "@/data/cities";
import { buildItinerary, dayTimeline, editItinerary } from "@/lib/itinerary";
import { hydrateDays, makeItineraryState } from "@/lib/itinerary-state";

function place(id: string): Place {
  const value = cities.flatMap((city) => city.places).find((p) => p.id === id);
  if (!value) throw new Error(`Missing fixture ${id}`);
  return value;
}

describe("Phase 5 itinerary rules", () => {
  it("defaults to ceil(place count / 4), clamped to 1 through 5", () => {
    expect(makeItineraryState(["os-castle"]).days).toBe(1);
    expect(makeItineraryState(["os-castle", "os-dotonbori", "os-tsutenkaku", "os-umeda", "os-shinsaibashi"]).days).toBe(2);
    expect(makeItineraryState(cities.flatMap((city) => city.places.map((p) => p.id))).days).toBe(5);
  });
  it("never pads two places into five days", () => {
    const state = makeItineraryState(["os-castle", "os-dotonbori"], 5);
    expect(state.itinerary).toHaveLength(2);
    expect(state.itinerary.map((day) => day.placeIds.length)).toEqual([1, 1]);
  });
  it("isolates the full-day park even from same-area restaurants", () => {
    const result = buildItinerary([place("os-usj"), place("usj-shakeshack"), place("usj-fugetsu")], 1);
    expect(result.find((day) => day.places.some((p) => p.id === "os-usj"))?.places.map((p) => p.id)).toEqual(["os-usj"]);
  });
  it("uses snack 20, light 40, and full 70 minute defaults", () => {
    expect(place("umeda-hanadako").stayMin).toBe(20);
    expect(place("namba-kinryu").stayMin).toBe(40);
    expect(place("umeda-kiji").stayMin).toBe(70);
    expect(place("os-kuromon").mealKind).toBe("snack");
  });
  it("starts lunch no earlier than noon and dinner no earlier than 18:00", () => {
    const rows = dayTimeline([place("umeda-kiji"), place("namba-mizuno")], "09:00");
    expect(rows.map((row) => row.from)).toEqual(["12:00", "18:00"]);
  });
  it("treats the first evening meal as dinner and leaves snacks unbounded", () => {
    expect(dayTimeline([place("namba-kinryu")], "09:00")[0]?.from).toBe("18:00");
    expect(dayTimeline([place("umeda-hanadako")], "09:00")[0]?.from).toBe("09:00");
  });
  it("keeps edits in persistence and resets them on regeneration", () => {
    const state = { ...makeItineraryState(["os-castle"]), stayOverrides: { "os-castle": 120 } };
    expect(hydrateDays(state)[0]?.places[0]?.stayMin).toBe(120);
    expect(hydrateDays(makeItineraryState(["os-castle"]))[0]?.places[0]?.stayMin).toBe(90);
  });
  it("tries to split long ordinary visits below ten hours", () => {
    const visits = ["os-castle", "os-tsutenkaku", "os-shinsaibashi"].map((id) => ({ ...place(id), stayMin: 240 }));
    const days = buildItinerary(visits, 1);
    expect(days).toHaveLength(2);
    expect(days.every((day) => day.places.reduce((sum, p) => sum + p.stayMin, 0) + (day.places.length - 1) * 25 <= 600)).toBe(true);
  });
  it("drops a day made empty by editing", () => {
    expect(editItinerary([{ city: "osaka", places: [place("os-castle")] }], 0, 0, "delete")).toEqual([]);
  });
});