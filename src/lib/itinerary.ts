import { areaOrder, type Place, type TimeSlot } from "@/data/cities";

export interface ItineraryDay { city: string; places: Place[] }
export const TRAVEL_MINUTES = 25;
const timeRank: Record<TimeSlot, number> = { morning: 0, any: 1, afternoon: 2, evening: 3, night: 4 };

export function buildItinerary(places: Place[], selectedDays: number): ItineraryDay[] {
  const daysRequested = Math.max(1, Math.min(5, selectedDays));
  const cityIds = [...new Set(places.map((place) => place.city))];
  const pools = cityIds.flatMap((city) => {
    const order = areaOrder(city);
    const sorted = places.filter((place) => place.city === city).sort((a, b) => order.indexOf(a.area) - order.indexOf(b.area));
    const regular = sorted.filter((place) => !(city === "osaka" && place.area === "유니버설시티"));
    const universal = sorted.filter((place) => city === "osaka" && place.area === "유니버설시티");
    return [
      ...(regular.length ? [{ city, places: regular, count: Math.ceil(regular.length / 5), dedicated: false }] : []),
      ...(universal.length ? [{ city, places: universal, count: Math.ceil(universal.length / 5), dedicated: true }] : []),
    ];
  });
  let total = pools.reduce((sum, pool) => sum + pool.count, 0);
  while (total < daysRequested) {
    const candidate = pools.filter((pool) => !pool.dedicated && pool.count < pool.places.length)
      .sort((a, b) => b.places.length / b.count - a.places.length / a.count)[0];
    if (!candidate) break;
    candidate.count += 1;
    total += 1;
  }
  return pools.flatMap((pool) => {
    let offset = 0;
    return Array.from({ length: pool.count }, (_, index) => {
      const size = Math.ceil((pool.places.length - offset) / (pool.count - index));
      const dayPlaces = pool.places.slice(offset, offset + size).sort((a, b) => timeRank[a.timeSlot] - timeRank[b.timeSlot]);
      offset += size;
      return { city: pool.city, places: dayPlaces };
    });
  });
}

export function clockTime(minutes: number): string {
  const normalized = minutes % (24 * 60);
  return `${String(Math.floor(normalized / 60)).padStart(2, "0")}:${String(normalized % 60).padStart(2, "0")}`;
}

export function dayTimeline(places: Place[], start: string) {
  const [hours = 9, minutes = 0] = start.split(":").map(Number);
  let cursor = hours * 60 + minutes;
  return places.map((place) => {
    const from = cursor;
    cursor += place.stayMin;
    const to = cursor;
    cursor += TRAVEL_MINUTES;
    return { place, from: clockTime(from), to: clockTime(to) };
  });
}

export function looseBlock(place: Place): "오전" | "오후" | "저녁" {
  return place.timeSlot === "morning" ? "오전" : place.timeSlot === "evening" || place.timeSlot === "night" ? "저녁" : "오후";
}

export function mapSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query })}`;
}

export function dayRouteUrl(places: Place[]): string {
  const first = places[0];
  const last = places.at(-1);
  if (!first || !last) return mapSearchUrl("大阪");
  const params = new URLSearchParams({ api: "1", origin: first.mapQuery, destination: last.mapQuery });
  const waypoints = places.slice(1, -1).slice(0, 9).map((place) => place.mapQuery);
  if (waypoints.length) params.set("waypoints", waypoints.join("|"));
  return `https://www.google.com/maps/dir/?${params}`;
}

export function editItinerary(days: ItineraryDay[], dayIndex: number, placeIndex: number, action: "up" | "down" | "delete" | number): ItineraryDay[] {
  const source = days[dayIndex];
  const place = source?.places[placeIndex];
  if (!source || !place) return days;
  const next = days.map((day) => ({ ...day, places: [...day.places] }));
  const from = next[dayIndex];
  if (!from) return days;
  if (typeof action === "number") {
    const target = next[action];
    if (!target || action === dayIndex) return days;
    from.places.splice(placeIndex, 1);
    target.places.push(place);
  } else if (action === "delete") from.places.splice(placeIndex, 1);
  else {
    const targetIndex = placeIndex + (action === "up" ? -1 : 1);
    const other = from.places[targetIndex];
    if (!other) return days;
    from.places[placeIndex] = other;
    from.places[targetIndex] = place;
  }
  return next;
}

export function itineraryText(days: ItineraryDay[], style: "timed" | "loose", start: string): string {
  return ["[제이워크 오사카 일정]", ...days.map((day, index) => [`${index + 1}일차`, ...dayTimeline(day.places, start).map(({ place, from }) => style === "timed" ? `${from} ${place.name}` : `${looseBlock(place)}: ${place.name}`), ""].join("\n")), "제이워크에서 만들었어요"].join("\n");
}