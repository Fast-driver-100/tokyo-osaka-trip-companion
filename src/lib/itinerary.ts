import { areaOrder, type Place, type TimeSlot } from "@/data/cities";

export interface ItineraryDay { city: string; places: Place[] }
export const TRAVEL_MINUTES = 25;
const timeRank: Record<TimeSlot, number> = { morning: 0, any: 1, afternoon: 2, evening: 3, night: 4 };
export const defaultDays = (count: number) => Math.max(1, Math.min(5, Math.ceil(count / 4)));
export const dayLoad = (places: Place[]) => places.reduce((sum, place) => sum + place.stayMin, 0) + Math.max(0, places.length - 1) * TRAVEL_MINUTES;
export const adjustedStay = (minutes: number, delta: number) => Math.max(15, Math.min(240, minutes + delta));

export function buildItinerary(places: Place[], selectedDays: number): ItineraryDay[] {
  const daysRequested = Math.min(places.length, Math.max(1, Math.min(5, selectedDays)));
  const cityIds = [...new Set(places.map((place) => place.city))];
  const pools = cityIds.flatMap((city) => {
    const order = areaOrder(city);
    const sorted = places.filter((place) => place.city === city).sort((a, b) => order.indexOf(a.area) - order.indexOf(b.area));
    const regular = sorted.filter((place) => !place.fullDay);
    const universal = sorted.filter((place) => place.fullDay);
    return [
      ...(regular.length ? [{ city, places: regular, count: Math.ceil(regular.length / 5), dedicated: false }] : []),
      ...universal.map((place) => ({ city, places: [place], count: 1, dedicated: true })),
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
  }).flatMap((day) => {
    if (day.places.some((place) => place.fullDay)) return [day];
    const result: ItineraryDay[] = [];
    let group: Place[] = [];
    for (const place of day.places) {
      if (group.length && dayLoad([...group, place]) > 600) {
        result.push({ city: day.city, places: group });
        group = [];
      }
      group.push(place);
    }
    if (group.length) result.push({ city: day.city, places: group });
    return result;
  });
}

export function clockTime(minutes: number): string {
  const normalized = minutes % (24 * 60);
  return `${String(Math.floor(normalized / 60)).padStart(2, "0")}:${String(normalized % 60).padStart(2, "0")}`;
}

export function dayTimeline(places: Place[], start: string) {
  const [hours = 9, minutes = 0] = start.split(":").map(Number);
  let cursor = hours * 60 + minutes;
  const blocks = mealBlocks(places);
  return places.map((place, index) => {
    const earliest = isMeal(place) ? (blocks[index] === "저녁" ? 18 * 60 : 12 * 60) : 0;
    const gap = Math.max(0, earliest - cursor);
    cursor += gap;
    const from = cursor;
    cursor += place.stayMin;
    const to = cursor;
    cursor += TRAVEL_MINUTES;
    return { place, from: clockTime(from), to: clockTime(to), gap, endMinutes: to };
  });
}

export function looseBlock(place: Place): "오전" | "오후" | "저녁" {
  return place.timeSlot === "morning" ? "오전" : place.timeSlot === "evening" || place.timeSlot === "night" ? "저녁" : "오후";
}

export function isMeal(place: Place) { return place.category === "food" && (place.mealKind === "light" || place.mealKind === "full"); }

export function mealBlocks(places: Place[]): ("오전" | "오후" | "저녁")[] {
  let meals = 0;
  return places.map((place) => {
    if (!isMeal(place)) return looseBlock(place);
    meals += 1;
    return meals > 1 || place.timeSlot === "evening" || place.timeSlot === "night" ? "저녁" : "오후";
  });
}

export function dayIsBusy(places: Place[], style: "timed" | "loose", start: string) {
  if (places.some((place) => place.fullDay)) return false;
  return dayLoad(places) > 600 || (style === "timed" && (dayTimeline(places, start).at(-1)?.endMinutes ?? 0) > 22 * 60);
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
    if (target.places.some((item) => item.fullDay) || place.fullDay) return days;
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
  return next.filter((day) => day.places.length);
}

export function itineraryText(days: ItineraryDay[], style: "timed" | "loose", start: string): string {
  return ["[제이워크 오사카 일정]", ...days.map((day, index) => {
    const blocks = mealBlocks(day.places);
    return [`${index + 1}일차`, ...dayTimeline(day.places, start).flatMap(({ place, from, to, gap }, i) => [
      ...(style === "timed" && gap ? [`자유 시간 · ${gap}분`] : []),
      style === "timed" ? `${from}–${to} ${place.name}` : `${blocks[i]}: ${place.name} · 머무는 시간 ${place.stayMin}분`,
      ...(i < day.places.length - 1 ? ["이동 약 25분 (대략)"] : []),
    ]), ""].join("\n");
  }), "제이워크에서 만들었어요"].join("\n");
}