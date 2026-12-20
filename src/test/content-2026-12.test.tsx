import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PlaceCard } from "@/components/PlaceCard";
import { SavedProvider } from "@/context/SavedContext";
import { allPlaces, getCity, OSAKA_AREA_ORDER, placeById } from "@/data/cities";
import { MUST_KNOW } from "@/data/osakaShopping";
import { buildItinerary, dayTimeline } from "@/lib/itinerary";
import { dropRemovedPlaces, makeItineraryState, validItineraryState } from "@/lib/itinerary-state";
import { readStorage } from "@/lib/storage";

const osaka = getCity("osaka")!;

describe("map links", () => {
  it("gives every place card its own map link", () => {
    const place = placeById("horie-hokkyokusei")!;
    render(<SavedProvider><PlaceCard place={place} /></SavedProvider>);
    const href = screen.getByRole("link", { name: `${place.name} 지도에서 보기` }).getAttribute("href")!;
    expect(new URL(href).searchParams.get("query")).toBe(place.mapQuery);
  });
  it("has a search query for every place", () => {
    expect(allPlaces.every((place) => place.mapQuery.trim())).toBe(true);
  });
});

describe("new Osaka venues", () => {
  it("fills the Shinsaibashi food gap and adds bars and cafes", () => {
    const meals = osaka.places.filter((p) => p.area === "신사이바시·미나미호리에" && p.category === "food" && !p.venue);
    expect(meals.length).toBeGreaterThanOrEqual(3);
    expect(osaka.places.filter((p) => p.venue === "bar")).toHaveLength(5);
    expect(osaka.places.filter((p) => p.venue === "cafe")).toHaveLength(4);
    expect(osaka.places.every((p) => OSAKA_AREA_ORDER.includes(p.area))).toBe(true);
  });
  it("puts bars in the evening and cafes in the daytime", () => {
    const places = ["namba-uranamba", "horie-lilo", "horie-orange"].map((id) => placeById(id)!);
    const timeline = buildItinerary(places, 1).flatMap((day) => dayTimeline(day.places, "11:00"));
    const from = (id: string) => timeline.find((item) => item.place.id === id)!.from;
    expect(from("namba-uranamba") >= "18:00").toBe(true);
    expect(from("horie-lilo") < "18:00").toBe(true);
  });
});

describe("places removed after the 2026-12-21 review", () => {
  const old = { days: 2, style: "loose", start: "10:30", savedSnapshot: ["os-takoyaki", "os-castle"], daysTouched: true, stayOverrides: { "os-takoyaki": 30, "os-castle": 120 },
    itinerary: [{ city: "osaka", placeIds: ["os-castle"] }, { city: "osaka", placeIds: ["os-takoyaki"] }] };
  it("no longer offers them", () => {
    expect(placeById("os-takoyaki")).toBeUndefined();
    expect(osaka.places).toHaveLength(58);
  });
  it("keeps the rest of an itinerary stored before the removal", () => {
    localStorage.setItem("jwalk:itinerary", JSON.stringify(old));
    const restored = readStorage("itinerary", makeItineraryState([]), validItineraryState, dropRemovedPlaces);
    expect(restored).toMatchObject({ start: "10:30", savedSnapshot: ["os-castle"], stayOverrides: { "os-castle": 120 }, itinerary: [{ city: "osaka", placeIds: ["os-castle"] }] });
    localStorage.clear();
  });
  it("falls back to a fresh itinerary when nothing is left, and leaves current ones untouched", () => {
    expect(dropRemovedPlaces({ ...old, itinerary: [old.itinerary[1]] })).toBeNull();
    const current = makeItineraryState(["os-castle"]);
    expect(dropRemovedPlaces(current)).toBe(current);
  });
});

describe("updated rules", () => {
  const text = MUST_KNOW.flatMap((card) => card.lines).join("\n");
  it("states the 2027 power bank limit and the tax refund minimum", () => {
    expect(text).toContain("2027년 1월 1일");
    expect(text).toContain("100Wh 이하");
    expect(text).toContain("5,000엔 이상");
  });
  it("lists a public smoking area in every Osaka area and no repeated rules", () => {
    expect(new Set(osaka.smokingSpots!.map((s) => s.area)).size).toBe(OSAKA_AREA_ORDER.length);
    expect(osaka.smokingTips.filter((tip) => tip.includes("가열식"))).toHaveLength(1);
  });
});

it("uses one spelling for each Osaka name", () => {
  const files = ["data", "routes", "components"].flatMap((dir) => {
    const root = join(process.cwd(), "src", dir);
    return readdirSync(root, { recursive: true, encoding: "utf8" }).filter((name) => /\.tsx?$/.test(name)).map((name) => join(root, name));
  });
  for (const file of files) expect(readFileSync(file, "utf8"), file).not.toMatch(/남카이|덴노지|요쓰바시|편집샵|구로몬시장/);
});
