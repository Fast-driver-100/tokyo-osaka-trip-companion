import { beforeEach, describe, expect, it } from "vitest";
import { AREAS, BETWEEN_SPOTS, MISTAKES, STYLE_MATCH, TOP5, TRAVEL_STYLES } from "@/data/osakaStay";
import { isReturningVisitor, recommendStay, toggleStayStyle } from "@/lib/stay";
import { mapSearchUrl } from "@/lib/maps";
import { writeStorage } from "@/lib/storage";

describe("Accommodation selection rules", () => {
  beforeEach(() => window.localStorage.clear());
  it("allows up to two travel styles", () => {
    expect(toggleStayStyle(["shopping", "food"], "quiet")).toEqual(["shopping", "food"]);
  });
  it("allows deselection after reaching the two-style limit", () => {
    expect(toggleStayStyle(["shopping", "food"], "shopping")).toEqual(["food"]);
  });
  it("uses the supplied first and second shopping recommendations", () => {
    expect(recommendStay(["shopping"]).map((item) => item.area?.id)).toEqual(["shinsaibashi", "horie"]);
  });
  it("places a shared area first for two styles", () => {
    const results = recommendStay(["shopping", "first"]);
    expect(results.map((item) => item.area?.id)).toEqual(["shinsaibashi", "horie", "namba"]);
    expect(results[0]?.shared).toBe(true);
    expect(results[0]?.reasons).toHaveLength(2);
  });
  it("keeps all 17 supplied areas and 14 travel styles", () => {
    expect(AREAS).toHaveLength(17);
    expect(TRAVEL_STYLES).toHaveLength(14);
    expect(new Set(AREAS.map((area) => area.id)).size).toBe(17);
    expect(Object.values(STYLE_MATCH).flatMap((match) => match.areas).every((id) => AREAS.some((area) => area.id === id))).toBe(true);
    expect(TOP5).toHaveLength(5);
    expect(BETWEEN_SPOTS).toHaveLength(5);
    expect(MISTAKES).toHaveLength(6);
  });
  it("starts new visitors on the accommodation introduction", () => {
    expect(isReturningVisitor()).toBe(false);
    writeStorage("stay-intro-seen", true);
    expect(isReturningVisitor()).toBe(true);
  });
  it("recognizes existing saved-place users", () => {
    writeStorage("saved", ["os-dotonbori"]);
    expect(isReturningVisitor()).toBe(true);
  });
  it("recognizes existing briefing progress", () => {
    writeStorage("briefing-step", 2);
    expect(isReturningVisitor()).toBe(true);
  });
  it("encodes the supplied map query in a Google Maps search", () => {
    const url = new URL(mapSearchUrl("Nankai Namba Station Dotonbori"));
    expect(`${url.origin}${url.pathname}`).toBe("https://www.google.com/maps/search/");
    expect(url.searchParams.get("api")).toBe("1");
    expect(url.searchParams.get("query")).toBe("Nankai Namba Station Dotonbori");
  });
});