import { cities, sampleOsakaPlaceIds } from "@/data/cities";
import { buildItinerary, type ItineraryDay } from "@/lib/itinerary";
import { isStringArray } from "@/lib/storage";

export interface ItineraryState {
  days: number;
  style: "timed" | "loose";
  start: string;
  savedSnapshot: string[];
  itinerary: { city: string; placeIds: string[] }[];
}

export function makeItineraryState(saved: string[], days = 3, style: "timed" | "loose" = "timed", start = "09:00"): ItineraryState {
  const ids = saved.length ? saved : sampleOsakaPlaceIds;
  const places = cities.flatMap((city) => city.places).filter((place) => ids.includes(place.id));
  const itinerary = buildItinerary(places, days).map((day) => ({ city: day.city, placeIds: day.places.map((place) => place.id) }));
  while (itinerary.length < days) itinerary.push({ city: itinerary.at(-1)?.city ?? "osaka", placeIds: [] });
  return { days, style, start, savedSnapshot: [...saved], itinerary };
}

export function validItineraryState(value: unknown): value is ItineraryState {
  if (!value || typeof value !== "object") return false;
  const s = value as Partial<ItineraryState>;
  const knownIds = new Set(cities.flatMap((city) => city.places.map((place) => place.id)));
  return Number.isInteger(s.days) && Number(s.days) >= 1 && Number(s.days) <= 5 && (s.style === "timed" || s.style === "loose") && typeof s.start === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(s.start) && isStringArray(s.savedSnapshot) && Array.isArray(s.itinerary) && s.itinerary.length > 0 && s.itinerary.every((day) => day && cities.some((city) => city.id === day.city) && isStringArray(day.placeIds) && day.placeIds.every((id: string) => knownIds.has(id))) && new Set(s.itinerary.flatMap((day) => day.placeIds)).size === s.itinerary.flatMap((day) => day.placeIds).length;
}

export function hydrateDays(state: ItineraryState): ItineraryDay[] {
  const all = cities.flatMap((city) => city.places);
  return state.itinerary.map((day) => ({ city: day.city, places: day.placeIds.flatMap((id) => { const place = all.find((item) => item.id === id); return place ? [place] : []; }) }));
}

export function savedChanged(saved: string[], snapshot: string[]) {
  return saved.length !== snapshot.length || saved.some((id) => !snapshot.includes(id));
}