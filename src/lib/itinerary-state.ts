import { allPlaces, cities, isKnownPlaceId, placeById, sampleOsakaPlaceIds, type Place } from "@/data/cities";
import { coursePlaces, courseById, type Course } from "@/data/courses";
import { buildItinerary, defaultDays, adjustedStay, maxStay, type ItineraryDay } from "@/lib/itinerary";
import { isStringArray } from "@/lib/storage";

export interface ItineraryState {
  days: number;
  style: "timed" | "loose";
  start: string;
  savedSnapshot: string[];
  itinerary: { city: string; placeIds: string[] }[];
  daysTouched?: boolean;
  stayOverrides?: Record<string, number>;
  /** Set while the itinerary is a recommended course exactly as provided. */
  courseId?: string;
}
/** A recommended course as one day, in the course's own order and start time. */
export function makeCourseState(course: Course, style: "timed" | "loose" = "timed"): ItineraryState {
  const placeIds = coursePlaces(course).map((place) => place.id);
  return { days: 1, style, start: course.start, savedSnapshot: placeIds, itinerary: [{ city: "osaka", placeIds }], daysTouched: false, stayOverrides: {}, courseId: course.id };
}
/** Rebuilds from the saved list, or from the course when the list is still that course. */
export function regenerateState(state: ItineraryState, saved: string[]): ItineraryState {
  const course = state.courseId ? courseById(state.courseId) : undefined;
  if (course && !savedChanged(saved, state.savedSnapshot)) return { ...makeCourseState(course, state.style), start: state.start };
  return makeItineraryState(saved, state.daysTouched ? state.days : undefined, state.style, state.start, state.daysTouched ?? false);
}

export function makeItineraryState(saved: string[], days?: number, style: "timed" | "loose" = "timed", start = "09:00", daysTouched = false): ItineraryState {
  const ids = saved.length ? saved : sampleOsakaPlaceIds;
  const places = allPlaces.filter((place) => ids.includes(place.id));
  const selectedDays = days ?? defaultDays(places.length);
  const itinerary = buildItinerary(places, selectedDays).map((day) => ({ city: day.city, placeIds: day.places.map((place) => place.id) }));
  return { days: selectedDays, style, start, savedSnapshot: [...saved], itinerary, daysTouched, stayOverrides: {} };
}

/** Drops places that were removed from the data, so one removed place does not reset a whole stored itinerary. */
export function dropRemovedPlaces(value: unknown): unknown {
  if (!value || typeof value !== "object") return value;
  const s = value as Partial<ItineraryState>;
  if (!isStringArray(s.savedSnapshot) || !Array.isArray(s.itinerary) || !s.itinerary.every((day) => day && isStringArray(day.placeIds))) return value;
  if (s.itinerary.every((day) => day.placeIds.every(isKnownPlaceId)) && s.savedSnapshot.every(isKnownPlaceId)) return value;
  const itinerary = s.itinerary.map((day) => ({ ...day, placeIds: day.placeIds.filter(isKnownPlaceId) })).filter((day) => day.placeIds.length);
  if (!itinerary.length) return null;
  const overrides = s.stayOverrides && typeof s.stayOverrides === "object" ? { stayOverrides: Object.fromEntries(Object.entries(s.stayOverrides).filter(([id]) => isKnownPlaceId(id))) } : {};
  return { ...s, ...overrides, savedSnapshot: s.savedSnapshot.filter(isKnownPlaceId), itinerary };
}

export function validItineraryState(value: unknown): value is ItineraryState {
  if (!value || typeof value !== "object") return false;
  const s = value as Partial<ItineraryState>;
  const validOverrides = s.stayOverrides === undefined || (s.stayOverrides !== null && typeof s.stayOverrides === "object" && !Array.isArray(s.stayOverrides) && Object.entries(s.stayOverrides).every(([id, minutes]) => isKnownPlaceId(id) && Number.isInteger(minutes) && minutes >= 15 && minutes <= maxStay(placeById(id) ?? {})));
  return validOverrides && (s.courseId === undefined || typeof s.courseId === "string") && (s.daysTouched === undefined || typeof s.daysTouched === "boolean") && Number.isInteger(s.days) && Number(s.days) >= 1 && Number(s.days) <= 5 && (s.style === "timed" || s.style === "loose") && typeof s.start === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(s.start) && isStringArray(s.savedSnapshot) && Array.isArray(s.itinerary) && s.itinerary.every((day) => day && cities.some((city) => city.id === day.city) && isStringArray(day.placeIds) && day.placeIds.every(isKnownPlaceId)) && new Set(s.itinerary.flatMap((day) => day.placeIds)).size === s.itinerary.flatMap((day) => day.placeIds).length;
}

export function hydrateDays(state: ItineraryState): ItineraryDay[] {
  return state.itinerary.map((day) => ({ city: day.city, places: day.placeIds.flatMap((id) => {
    const place = placeById(id);
    const stayMin = state.stayOverrides?.[id];
    return place ? [{ ...place, stayMin: stayMin ?? place.stayMin }] : [];
  }) })).filter((day) => day.places.length);
}

export function changeStay(state: ItineraryState, place: Place, delta: number): ItineraryState {
  return { ...state, stayOverrides: { ...state.stayOverrides, [place.id]: adjustedStay(place.stayMin, delta, maxStay(place)) } };
}

export function savedChanged(saved: string[], snapshot: string[]) {
  return saved.length !== snapshot.length || saved.some((id) => !snapshot.includes(id));
}