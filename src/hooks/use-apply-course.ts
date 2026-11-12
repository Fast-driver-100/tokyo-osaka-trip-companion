import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { useSaved } from "@/context/SavedContext";
import { coursePlaces, type Course } from "@/data/courses";
import { makeItineraryState, validItineraryState, type ItineraryState } from "@/lib/itinerary-state";
import { readStorage, writeStorage } from "@/lib/storage";
import { trackEvent } from "@/lib/track";

/** True when the stored itinerary differs from what the generator would produce for its own settings. */
export function isEditedItinerary(state: ItineraryState | null): boolean {
  if (!state) return false;
  const generated = makeItineraryState(state.savedSnapshot, state.days, state.style, state.start);
  return Object.keys(state.stayOverrides ?? {}).length > 0 || JSON.stringify(generated.itinerary) !== JSON.stringify(state.itinerary.filter((day) => day.placeIds.length));
}

export function useApplyCourse(onApplied?: (state: ItineraryState) => void) {
  const { addMany } = useSaved();
  const navigate = useNavigate();
  return (course: Course) => {
    const stored = readStorage<ItineraryState | null>("itinerary", null, (v): v is ItineraryState | null => v === null || validItineraryState(v));
    if (isEditedItinerary(stored) && !window.confirm("수정한 일정이 사라져요. 이 코스로 다시 만들까요?")) return;
    const ids = coursePlaces(course).map((place) => place.id);
    const saved = addMany(ids);
    const state = makeItineraryState(saved, stored?.daysTouched ? stored.days : undefined, stored?.style ?? "timed", stored?.start ?? "09:00", stored?.daysTouched ?? false);
    writeStorage("itinerary", state);
    toast.success(`코스의 ${ids.length}곳을 저장 목록에 담았어요`);
    trackEvent("course_apply", { course_id: course.id });
    onApplied?.(state);
    void navigate({ to: "/itinerary" });
  };
}
