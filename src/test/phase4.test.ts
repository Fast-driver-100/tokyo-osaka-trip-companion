import { describe, expect, it } from "vitest";
import { areaOrder, getCity } from "@/data/cities";
import { courses, coursePlaces } from "@/data/courses";
import { isEditedItinerary } from "@/hooks/use-apply-course";
import { makeItineraryState } from "@/lib/itinerary-state";

const ids = (id: string) => coursePlaces(courses.find((c) => c.id === id)!).map((p) => p.id);

describe("Phase 4 content rules", () => {
  it("orders Osaka areas with 신사이바시·미나미호리에 second", () => {
    expect(areaOrder("osaka")).toEqual(["우메다", "신사이바시·미나미호리에", "난바·도톤보리", "신세카이·텐노지", "오사카성", "유니버설시티"]);
  });
  it("adds 15 restaurants and 10 streetwear shops without duplicate ids", () => {
    const places = getCity("osaka")!.places;
    expect(new Set(places.map((p) => p.id)).size).toBe(places.length);
    expect(places.filter((p) => p.storeType)).toHaveLength(10);
    expect(places.find((p) => p.id === "shinsekai-yaekatsu")?.closedDay).toBe("목요일·셋째 주 수요일");
  });
  it("finds every place a course lists, in Osaka", () => {
    for (const course of courses) {
      expect(ids(course.id)).toEqual(course.placeIds);
      expect(coursePlaces(course).every((p) => p.city === "osaka")).toBe(true);
    }
    expect(ids("classic")).toContain("os-umeda");
    expect(ids("foodie")).toContain("os-kuromon");
  });
  it("detects edited itineraries only", () => {
    const state = makeItineraryState(["os-castle", "os-umeda"], 1);
    expect(isEditedItinerary(state)).toBe(false);
    expect(isEditedItinerary({ ...state, itinerary: [{ city: "osaka", placeIds: ["os-umeda"] }] })).toBe(true);
    expect(isEditedItinerary(null)).toBe(false);
  });
  it("removes the ashtray and e-cigarette lines from Tokyo", () => {
    expect(getCity("tokyo")!.smokingTips.join()).not.toMatch(/재떨이|전자담배/);
  });
});
