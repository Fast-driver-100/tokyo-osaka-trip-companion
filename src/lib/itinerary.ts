import { areaOrder, getCity, type Place, type TimeSlot } from "@/data/cities";
import { mapSearchUrl } from "@/lib/maps";

export interface ItineraryDay { city: string; places: Place[] }
export const TRAVEL_MINUTES = 25;
const timeRank: Record<TimeSlot, number> = { morning: 0, any: 1, afternoon: 2, evening: 3, night: 4 };
export const defaultDays = (count: number) => Math.max(1, Math.min(5, Math.ceil(count / 4)));
export const dayLoad = (places: Place[]) => places.reduce((sum, place) => sum + place.stayMin, 0) + Math.max(0, places.length - 1) * TRAVEL_MINUTES;
/** Longest stay a place can be set to; full-day places such as theme parks need more room. */
export const maxStay = (place: Pick<Place, "fullDay">) => (place.fullDay ? 720 : 240);
export const adjustedStay = (minutes: number, delta: number, max = 240) => Math.max(15, Math.min(max, minutes + delta));
const LATEST_END = 22 * 60;
const DEFAULT_START = "09:00";
const dayEnd = (places: Place[], start: string) => dayTimeline(places, start).at(-1)?.endMinutes ?? 0;

/** Same-area meals that still fit after a full-day visit, at most two. */
function mealsAfterFullDay(fullDay: Place, places: Place[]): Place[] {
  const meals: Place[] = [];
  for (const place of places) {
    if (meals.length === 2) break;
    if (place.fullDay || place.lunchOnly || place.area !== fullDay.area || place.category !== "food") continue;
    if (dayEnd([fullDay, ...meals, place], DEFAULT_START) <= LATEST_END) meals.push(place);
  }
  return meals;
}

export function buildItinerary(places: Place[], selectedDays: number): ItineraryDay[] {
  const daysRequested = Math.min(places.length, Math.max(1, Math.min(5, selectedDays)));
  const cityIds = [...new Set(places.map((place) => place.city))];
  const pools = cityIds.flatMap((city) => {
    const order = areaOrder(city);
    const sorted = places.filter((place) => place.city === city).sort((a, b) => order.indexOf(a.area) - order.indexOf(b.area));
    const universal = sorted.filter((place) => place.fullDay).map((place) => [place, ...mealsAfterFullDay(place, sorted)]);
    const attached = new Set(universal.flat().map((place) => place.id));
    const regular = sorted.filter((place) => !attached.has(place.id));
    return [
      ...(regular.length ? [{ city, places: regular, count: Math.ceil(regular.length / 5), dedicated: false }] : []),
      ...universal.map((group) => ({ city, places: group, count: 1, dedicated: true })),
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
      const dayPlaces = pool.places.slice(offset, offset + size)
        .sort((a, b) => timeRank[a.timeSlot] - timeRank[b.timeSlot] || Number(b.lunchOnly ?? false) - Number(a.lunchOnly ?? false));
      offset += size;
      return { city: pool.city, places: dayPlaces };
    });
  }).flatMap((day) => {
    if (day.places.some((place) => place.fullDay)) return [day];
    const result: ItineraryDay[] = [];
    let group: Place[] = [];
    for (const place of day.places) {
      const next = [...group, place];
      if (group.length && (dayLoad(next) > 600 || dayEnd(next, DEFAULT_START) > LATEST_END)) {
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
    const earliest = isMeal(place) ? (blocks[index] === "저녁" ? 18 * 60 : 12 * 60) : blocks[index] === "저녁" ? (place.timeSlot === "night" ? 18 * 60 : 17 * 60) : 0;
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
  const blocks = places.map((place) => {
    if (!isMeal(place)) return looseBlock(place);
    meals += 1;
    if (place.lunchOnly) return "오후";
    return meals > 1 || place.timeSlot === "evening" || place.timeSlot === "night" ? "저녁" : "오후";
  });
  // Evening sights wait for the evening, unless the order puts a daytime place after them.
  return blocks.map((block, index) => !isMeal(places[index]!) && block === "저녁" && blocks.slice(index + 1).some((later) => later !== "저녁") ? "오후" : block);
}

export function dayIsBusy(places: Place[], style: "timed" | "loose", start: string) {
  const late = style === "timed" && dayEnd(places, start) > LATEST_END;
  if (places.some((place) => place.fullDay)) return places.length > 1 && late;
  return dayLoad(places) > 600 || late;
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

/** A full-day visit keeps its day; only meals from the same area may join it. */
export function canJoinDay(place: Place, day: ItineraryDay): boolean {
  if (place.fullDay) return false;
  const fullDay = day.places.find((item) => item.fullDay);
  return !fullDay || (place.category === "food" && place.area === fullDay.area);
}
export function durationText(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours ? `${hours}시간` : "", rest ? `${rest}분` : ""].filter(Boolean).join(" ");
}
/** Free time before a visit. At the start of a day it only says when the day begins. */
export function gapText(index: number, gap: number, from: string): string {
  return index === 0 ? `이날은 ${from}부터예요` : `빈 시간 ${durationText(gap)}`;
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
    if (!canJoinDay(place, target)) return days;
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
  return [`[제이워크 ${[...new Set(days.map((day) => getCity(day.city)?.name ?? day.city))].join("·")} 일정]`, ...days.map((day, index) => {
    const blocks = mealBlocks(day.places);
    return [`${index + 1}일차`, ...dayTimeline(day.places, start).flatMap(({ place, from, to, gap }, i) => [
      ...(style === "timed" && gap ? [gapText(i, gap, from)] : []),
      style === "timed" ? `${from}–${to} ${place.name}` : `${blocks[i]}: ${place.name} · 머무는 시간 ${place.stayMin}분`,
      ...(i < day.places.length - 1 ? ["이동 약 25분 (대략)"] : []),
    ]), ""].join("\n");
  }), "제이워크에서 만들었어요"].join("\n");
}