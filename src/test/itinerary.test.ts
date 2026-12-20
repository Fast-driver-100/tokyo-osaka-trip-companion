import { describe, expect, it } from "vitest";
import { briefingRemainingMinutes, cities, sampleOsakaPlaceIds, type Place } from "@/data/cities";
import { buildItinerary, dayRouteUrl, dayTimeline, looseBlock } from "@/lib/itinerary";
import { mapSearchUrl } from "@/lib/maps";

const osaka = cities.find((city) => city.id === "osaka");
const places = osaka?.places ?? [];
function place(id: string): Place {
  const result = cities.flatMap((city) => city.places).find((item) => item.id === id);
  if (!result) throw new Error(`Missing fixture: ${id}`);
  return result;
}

describe("Briefing and itinerary rules", () => {
  it("counts current and remaining steps at three minutes each", () => {
    expect(Array.from({ length: 6 }, (_, step) => briefingRemainingMinutes(step))).toEqual([18, 15, 12, 9, 6, 3]);
  });
  it("uses exactly eight existing Osaka places for the sample", () => {
    expect(sampleOsakaPlaceIds).toHaveLength(8);
    expect(sampleOsakaPlaceIds.every((id) => places.some((item) => item.id === id))).toBe(true);
  });
  it("keeps Universal City on its own day", () => {
    const result = buildItinerary(places, 3);
    expect(result.find((day) => day.places.some((item) => item.id === "os-usj"))?.places.every((item) => item.area === "유니버설시티")).toBe(true);
  });
  it("caps each day at five places, even with only one day requested", () => {
    const original = ["os-castle", "os-dotonbori", "os-tsutenkaku", "os-usj", "os-kuromon", "namba-wanaka", "os-kushikatsu", "os-shinsaibashi", "os-umeda"].map(place);
    const result = buildItinerary(original, 1);
    expect(result).toHaveLength(3);
    expect(result.every((day) => day.places.length <= 5)).toBe(true);
    expect(result.flatMap((day) => day.places)).toHaveLength(9);
  });
  it("spreads ordinary places over selected days in area order", () => {
    const result = buildItinerary([place("os-castle"), place("os-tsutenkaku"), place("os-dotonbori"), place("os-umeda")], 4);
    expect(result.map((day) => day.places[0]?.id)).toEqual(["os-umeda", "os-dotonbori", "os-tsutenkaku", "os-castle"]);
  });
  it("keeps separate cities on separate days", () => {
    const result = buildItinerary([place("tk-sensoji"), place("os-dotonbori")], 1);
    expect(result).toHaveLength(2);
    expect(result.every((day) => day.places.every((item) => item.city === day.city))).toBe(true);
  });
  it("orders each day by morning, afternoon, evening, night", () => {
    const result = buildItinerary([place("os-kushikatsu"), place("os-tsutenkaku"), place("os-kuromon"), place("os-umeda")], 1);
    expect(result[0]?.places.map((item) => item.timeSlot)).toEqual(["morning", "afternoon", "evening", "night"]);
  });
  it("uses the chosen start, stay durations and exactly 25-minute transfers", () => {
    const result = dayTimeline([place("os-kuromon"), place("os-tsutenkaku")], "09:00");
    expect(result.map(({ from, to }) => [from, to])).toEqual([["09:00", "09:20"], ["09:45", "10:30"]]);
    expect(dayTimeline([place("os-kuromon")], "11:30")[0]?.from).toBe("11:30");
  });
  it("maps morning, afternoon and evening/night to loose day blocks", () => {
    expect(["os-kuromon", "os-tsutenkaku", "os-kushikatsu", "os-umeda"].map((id) => looseBlock(place(id)))).toEqual(["오전", "오후", "저녁", "저녁"]);
  });
  it("preserves Japanese search queries and directions endpoints", () => {
    expect(new URL(mapSearchUrl("喫煙所 難波")).searchParams.get("query")).toBe("喫煙所 難波");
    const route = new URL(dayRouteUrl([place("os-kuromon"), place("os-tsutenkaku"), place("os-castle")]));
    expect(route.pathname).toBe("/maps/dir/");
    expect(route.searchParams.get("origin")).toBe(place("os-kuromon").mapQuery);
    expect(route.searchParams.get("destination")).toBe(place("os-castle").mapQuery);
    expect(route.searchParams.get("waypoints")).toBe(place("os-tsutenkaku").mapQuery);
  });
  it("limits route waypoints to nine", () => {
    const route = new URL(dayRouteUrl([...places, ...places]));
    expect(route.searchParams.get("waypoints")?.split("|")).toHaveLength(9);
  });
});