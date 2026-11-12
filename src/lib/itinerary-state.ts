import { cities, sampleOsakaPlaceIds, type Place } from "@/data/cities";
import { buildItinerary, defaultDays, adjustedStay, type ItineraryDay } from "@/lib/itinerary";
import { isStringArray } from "@/lib/storage";

export interface ItineraryState {
  days: number;
  style: "timed" | "loose";
  start: string;
  savedSnapshot: string[];
  itinerary: { city: string; placeIds: string[] }[];
  daysTouched?: boolean;
  stayOverrides?: Record<string, number>;
}

export function makeItineraryState(saved: string[], days?: number, style: "timed" | "loose" = "timed", start = "09:00", daysTouched = false): ItineraryState {
  const ids = saved.length ? saved : sampleOsakaPlaceIds;
  const places = cities.flatMap((city) => city.places).filter((place) => ids.includes(place.id));
  const selectedDays = days ?? defaultDays(places.length);
  const itinerary = buildItinerary(places, selectedDays).map((day) => ({ city: day.city, placeIds: day.places.map((place) => place.id) }));
  return { days: selectedDays, style, start, savedSnapshot: [...saved], itinerary, daysTouched, stayOverrides: {} };
}

export function validItineraryState(value: unknown): value is ItineraryState {
  if (!value || typeof value !== "object") return false;
  const s = value as Partial<ItineraryState>;
  const knownIds = new Set(cities.flatMap((city) => city.places.map((place) => place.id)));
  const validOverrides = s.stayOverrides === undefined || (s.stayOverrides !== null && typeof s.stayOverrides === "object" && !Array.isArray(s.stayOverrides) && Object.entries(s.stayOverrides).every(([id, minutes]) => knownIds.has(id) && Number.isInteger(minutes) && minutes >= 15 && minutes <= 240));
  return validOverrides && (s.daysTouched === undefined || typeof s.daysTouched === "boolean") && Number.isInteger(s.days) && Number(s.days) >= 1 && Number(s.days) <= 5 && (s.style === "timed" || s.style === "loose") && typeof s.start === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(s.start) && isStringArray(s.savedSnapshot) && Array.isArray(s.itinerary) && s.itinerary.every((day) => day && cities.some((city) => city.id === day.city) && isStringArray(day.placeIds) && day.placeIds.every((id: string) => knownIds.has(id))) && new Set(s.itinerary.flatMap((day) => day.placeIds)).size === s.itinerary.flatMap((day) => day.placeIds).length;
}

export function hydrateDays(state: ItineraryState): ItineraryDay[] {
  const all = cities.flatMap((city) => city.places);
  return state.itinerary.map((day) => ({ city: day.city, places: day.placeIds.flatMap((id) => {
    const place = all.find((item) => item.id === id);
    const stayMin = state.stayOverrides?.[id];
    return place ? [{ ...place, stayMin: stayMin ?? place.stayMin }] : [];
  }) })).filter((day) => day.places.length);
}

export function changeStay(state: ItineraryState, place: Place, delta: number): ItineraryState {
  return { ...state, stayOverrides: { ...state.stayOverrides, [place.id]: adjustedStay(place.stayMin, delta) } };
}

export function savedChanged(saved: string[], snapshot: string[]) {
  return saved.length !== snapshot.length || saved.some((id) => !snapshot.includes(id));
}