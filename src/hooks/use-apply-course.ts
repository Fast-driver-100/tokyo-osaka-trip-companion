import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { useSaved } from "@/context/SavedContext";
import { courseById, coursePlaces, type Course } from "@/data/courses";
import { dropRemovedPlaces, makeCourseState, makeItineraryState, savedChanged, validItineraryState, type ItineraryState } from "@/lib/itinerary-state";
import { readStorage, writeStorage } from "@/lib/storage";
import { trackEvent } from "@/lib/track";

/** True when the stored itinerary differs from what the generator would produce for its own settings. */
export function isEditedItinerary(state: ItineraryState | null): boolean {
  if (!state) return false;
  const course = state.courseId ? courseById(state.courseId) : undefined;
  const generated = course ? makeCourseState(course, state.style) : makeItineraryState(state.savedSnapshot, state.days, state.style, state.start);
  return Object.keys(state.stayOverrides ?? {}).length > 0 || JSON.stringify(generated.itinerary) !== JSON.stringify(state.itinerary.filter((day) => day.placeIds.length));
}

/** Nothing of the user's own is lost when the list is empty or is still an untouched course. */
export function needsCourseChoice(saved: string[], stored: ItineraryState | null): boolean {
  if (isEditedItinerary(stored)) return true;
  return saved.length > 0 && !(stored?.courseId && !savedChanged(saved, stored.savedSnapshot));
}

export function useApplyCourse(onApplied?: (state: ItineraryState) => void) {
  const { saved, addMany, replaceAll } = useSaved();
  const navigate = useNavigate();
  const [pending, setPending] = useState<Course | null>(null);
  const readStored = () => readStorage<ItineraryState | null>("itinerary", null, (v): v is ItineraryState | null => v === null || validItineraryState(v), dropRemovedPlaces);

  const apply = (course: Course, mode: "replace" | "add") => {
    const stored = readStored();
    const ids = coursePlaces(course).map((place) => place.id);
    let state: ItineraryState;
    if (mode === "replace") {
      replaceAll(ids);
      state = makeCourseState(course, stored?.style ?? "timed");
    } else {
      state = makeItineraryState(addMany(ids), stored?.daysTouched ? stored.days : undefined, stored?.style ?? "timed", stored?.start ?? "09:00", stored?.daysTouched ?? false);
    }
    writeStorage("itinerary", state);
    setPending(null);
    toast.success(mode === "replace" ? `${course.title} 일정을 짰어요` : `코스의 ${ids.length}곳을 저장 목록에 더했어요`);
    trackEvent("course_apply", { course_id: course.id, mode });
    onApplied?.(state);
    void navigate({ to: "/itinerary" });
  };
  const choose = (course: Course) => {
    if (needsCourseChoice(saved, readStored())) setPending(course);
    else apply(course, "replace");
  };
  return { choose, apply, pending, cancel: () => setPending(null), savedCount: saved.length };
}
