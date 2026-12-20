import { describe, expect, it } from "vitest";
import { cities, type Place } from "@/data/cities";
import { adjustedStay, buildItinerary, dayIsBusy, dayTimeline, editItinerary, mealBlocks } from "@/lib/itinerary";
import { changeStay, hydrateDays, makeItineraryState, validItineraryState } from "@/lib/itinerary-state";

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
  it("puts same-area dinners after the full-day park, at most two", () => {
    const result = buildItinerary([place("usj-shakeshack"), place("usj-fugetsu"), place("usj-pomme"), place("os-usj")], 1);
    expect(result[1]?.places.map((p) => p.id)).toEqual(["os-usj", "usj-shakeshack", "usj-fugetsu"]);
    expect(result[0]?.places.map((p) => p.id)).toEqual(["usj-pomme"]);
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
  it("clamps 15-minute adjustments between 15 and 240", () => {
    expect(adjustedStay(20, -15)).toBe(15);
    expect(adjustedStay(230, 15)).toBe(240);
    expect(adjustedStay(70, 15)).toBe(85);
    const state = changeStay(makeItineraryState(["umeda-kiji"]), place("umeda-kiji"), 15);
    expect(hydrateDays(state)[0]?.places[0]?.stayMin).toBe(85);
    expect(validItineraryState(JSON.parse(JSON.stringify(state)))).toBe(true);
    expect(validItineraryState({ ...state, stayOverrides: { "umeda-kiji": 241 } })).toBe(false);
  });
  it("inserts concrete lunch and dinner gaps and uses corresponding loose blocks", () => {
    const places = [place("umeda-kiji"), place("namba-mizuno")];
    expect(dayTimeline(places, "09:00").map((row) => row.gap)).toEqual([180, 265]);
    expect(mealBlocks(places)).toEqual(["오후", "저녁"]);
  });
  it("flags end times after 22:00 and exempts full-day visits", () => {
    expect(dayIsBusy([place("os-castle")], "timed", "21:00")).toBe(true);
    expect(dayIsBusy([place("os-castle")], "timed", "20:30")).toBe(false);
    expect(dayIsBusy([place("os-usj")], "timed", "21:00")).toBe(false);
  });
  it("prevents adding another visit to the full-day park", () => {
    const days = [{ city: "osaka", places: [place("os-castle")] }, { city: "osaka", places: [place("os-usj")] }];
    expect(editItinerary(days, 0, 0, 1)).toBe(days);
  });
});