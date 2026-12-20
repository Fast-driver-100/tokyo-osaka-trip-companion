import { afterEach, describe, expect, it } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { vi } from "vitest";
import { CourseRow } from "@/components/CourseRow";
import { SavedProvider } from "@/context/SavedContext";
import { placeById } from "@/data/cities";
import { courseById, courses } from "@/data/courses";
import { needsCourseChoice } from "@/hooks/use-apply-course";
import { buildItinerary, dayIsBusy, dayTimeline, durationText, editItinerary, gapText, itineraryText, mealBlocks } from "@/lib/itinerary";
import { changeStay, hydrateDays, makeCourseState, makeItineraryState, regenerateState, validItineraryState } from "@/lib/itinerary-state";

vi.mock("@tanstack/react-router", () => ({ useNavigate: () => () => Promise.resolve(), Link: ({ children }: { children: ReactNode }) => children }));
afterEach(() => window.localStorage.clear());

const place = (id: string) => placeById(id)!;
const course = (id: string) => courseById(id)!;
const times = (id: string) => {
  const state = makeCourseState(course(id));
  return dayTimeline(hydrateDays(state)[0]!.places, state.start).map((row) => [row.place.id, row.from]);
};
const stored = (key: string) => JSON.parse(window.localStorage.getItem(`jwalk:${key}`) ?? "null");

describe("Recommended courses", () => {
  it("always makes exactly one day that ends by 22:00, with every place", () => {
    for (const item of courses) {
      const state = makeCourseState(item);
      const days = hydrateDays(state);
      expect(days).toHaveLength(1);
      expect(days[0]!.places.map((p) => p.id)).toEqual(item.placeIds);
      expect(dayIsBusy(days[0]!.places, "timed", state.start)).toBe(false);
      expect(validItineraryState(state)).toBe(true);
    }
  });
  it("starts the park in the morning and eats afterwards", () => {
    expect(times("usj")).toEqual([["os-usj", "09:00"], ["usj-shakeshack", "18:00"], ["usj-fugetsu", "19:05"]]);
  });
  it("shows Dotonbori at night in the classic and half-day courses", () => {
    expect(Object.fromEntries(times("classic"))["os-dotonbori"]).toBe("17:00");
    expect(times("light")[0]).toEqual(["os-kushikatsu", "17:00"]);
    expect(times("light").at(-1)).toEqual(["os-dotonbori", "20:15"]);
  });
  it("rebuilds the same course until the saved list changes", () => {
    const state = makeCourseState(course("light"));
    expect(regenerateState(state, state.savedSnapshot)).toEqual(state);
    expect(regenerateState(state, ["os-castle"]).courseId).toBeUndefined();
  });
});

describe("Evening, lunch and full-day rules", () => {
  it("keeps evening and night sights out of the daytime", () => {
    const rows = dayTimeline(buildItinerary(["os-umeda", "os-dotonbori", "os-kuromon"].map(place), 1)[0]!.places, "09:00");
    expect(rows.map((row) => [row.place.id, row.from])).toEqual([["os-kuromon", "09:00"], ["os-dotonbori", "17:00"], ["os-umeda", "18:25"]]);
  });
  it("respects a user who moves an evening sight before a daytime place", () => {
    const order = [place("os-dotonbori"), place("os-castle")];
    expect(dayTimeline(order, "09:00").map((row) => row.from)).toEqual(["09:00", "10:25"]);
    expect(mealBlocks(order)).toEqual(["오후", "오전"]);
  });
  it("never uses a lunch-only restaurant as dinner", () => {
    const [day] = buildItinerary([place("castle-goodspoon"), place("castle-tokumasa"), place("os-castle")], 1);
    const rows = dayTimeline(day!.places, "09:00");
    expect(rows.find((row) => row.place.id === "castle-tokumasa")?.from).toBe("12:00");
    expect(mealBlocks([place("castle-goodspoon"), place("castle-tokumasa")])).toEqual(["오후", "오후"]);
  });
  it("lets the park's stay go down and back up", () => {
    const base = makeCourseState(course("usj"));
    const less = changeStay(base, place("os-usj"), -15);
    expect(less.stayOverrides?.["os-usj"]).toBe(465);
    expect(changeStay(less, hydrateDays(less)[0]!.places[0]!, 15).stayOverrides?.["os-usj"]).toBe(480);
    expect(validItineraryState(less)).toBe(true);
  });
  it("only lets same-area meals join the park day", () => {
    const days = [{ city: "osaka", places: [place("usj-pomme"), place("os-castle")] }, { city: "osaka", places: [place("os-usj")] }];
    expect(editItinerary(days, 0, 0, 1)[1]?.places.map((p) => p.id)).toEqual(["os-usj", "usj-pomme"]);
    expect(editItinerary(days, 0, 1, 1)).toBe(days);
  });
});

describe("Wording", () => {
  it("reads free time in hours and minutes", () => {
    expect(durationText(265)).toBe("4시간 25분");
    expect(durationText(120)).toBe("2시간");
    expect(gapText(0, 540, "18:00")).toBe("이날은 18:00부터예요");
  });
  it("names the copied text after its cities", () => {
    const title = (ids: string[]) => itineraryText(hydrateDays(makeItineraryState(ids)), "timed", "09:00").split("\n")[0];
    expect(title(["tk-sensoji"])).toBe("[제이워크 도쿄 일정]");
    expect(title(["os-castle"])).toBe("[제이워크 오사카 일정]");
    expect(title(["tk-sensoji", "os-castle"])).toBe("[제이워크 도쿄·오사카 일정]");
  });
});

describe("Choosing a second course", () => {
  const pick = (index: number) => fireEvent.click(screen.getAllByRole("button", { name: "이 코스로 일정 짜기" })[index]!);
  const open = async () => { await act(async () => { render(<SavedProvider><CourseRow /></SavedProvider>); }); };

  it("swaps an untouched course without asking", async () => {
    await open();
    pick(4);
    expect(stored("saved")).toEqual(course("usj").placeIds);
    pick(0);
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(stored("saved")).toEqual(course("classic").placeIds);
    expect(stored("itinerary").itinerary).toHaveLength(1);
  });
  it("asks before replacing the user's own hearts, and can add instead", async () => {
    window.localStorage.setItem("jwalk:saved", JSON.stringify(["os-castle"]));
    await open();
    pick(0);
    expect(screen.getByRole("alertdialog")).toBeTruthy();
    expect(stored("saved")).toEqual(["os-castle"]);
    fireEvent.click(screen.getByRole("button", { name: "저장한 곳에 더하기" }));
    expect(stored("saved")).toEqual(["os-castle", ...course("classic").placeIds]);
  });
  it("starts over when asked to", async () => {
    window.localStorage.setItem("jwalk:saved", JSON.stringify(["os-castle"]));
    await open();
    pick(3);
    fireEvent.click(screen.getByRole("button", { name: "이 코스로 새로 시작" }));
    expect(stored("saved")).toEqual(course("light").placeIds);
  });
  it("treats edits to a course as the user's own", () => {
    const state = makeCourseState(course("usj"));
    expect(needsCourseChoice(state.savedSnapshot, state)).toBe(false);
    expect(needsCourseChoice(state.savedSnapshot, { ...state, stayOverrides: { "os-usj": 300 } })).toBe(true);
    expect(needsCourseChoice([], null)).toBe(false);
  });
});
