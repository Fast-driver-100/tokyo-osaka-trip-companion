import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin, Minus, Plus, Route as RouteIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSaved } from "@/context/SavedContext";
import { cities, getCity, sampleOsakaPlaceIds, type Place } from "@/data/cities";
import { buildItinerary, dayRouteUrl, dayTimeline, looseBlock, mapSearchUrl } from "@/lib/itinerary";

export const Route = createFileRoute("/itinerary")({
  head: () => ({
    meta: [
      { title: "일정 — 제이워크" },
      { name: "description", content: "제이워크 일정 화면" },
      { property: "og:title", content: "일정 — 제이워크" },
      { property: "og:description", content: "제이워크 일정 화면" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ItineraryPage,
});

function PlaceMapLink({ place }: { place: Place }) {
  return <Button asChild variant="ghost" size="sm" className="mt-1 px-0 text-primary"><a href={mapSearchUrl(place.mapQuery)} target="_blank" rel="noreferrer"><MapPin />구글맵 열기</a></Button>;
}

function ItineraryPage() {
  const { saved } = useSaved();
  const [days, setDays] = useState(3);
  const [style, setStyle] = useState<"timed" | "loose">("timed");
  const [start, setStart] = useState("09:00");
  const allPlaces = cities.flatMap((city) => city.places);
  const places = saved.length ? allPlaces.filter((place) => saved.includes(place.id)) : allPlaces.filter((place) => sampleOsakaPlaceIds.includes(place.id));
  const itinerary = buildItinerary(places, days);
  return <div className="px-5 pt-6">
    <h1 className="text-2xl font-bold">여행 일정</h1>
    <div className="mt-5 space-y-4 border-y border-border py-4">
      <div className="flex items-center justify-between"><span className="text-sm font-semibold">여행 일수</span><div className="flex items-center gap-3"><Button variant="outline" size="icon" disabled={days === 1} aria-label="여행 일수 줄이기" onClick={() => setDays((value) => value - 1)}><Minus /></Button><span className="w-10 text-center font-bold">{days}일</span><Button variant="outline" size="icon" disabled={days === 5} aria-label="여행 일수 늘리기" onClick={() => setDays((value) => value + 1)}><Plus /></Button></div></div>
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="일정 스타일"><Button aria-pressed={style === "timed"} onClick={() => setStyle("timed")} variant={style === "timed" ? "default" : "outline"} className="h-auto whitespace-normal px-2 py-3 text-xs">시간 단위 촘촘하게</Button><Button aria-pressed={style === "loose"} onClick={() => setStyle("loose")} variant={style === "loose" ? "default" : "outline"} className="h-auto whitespace-normal px-2 py-3 text-xs">하루 단위 느슨하게</Button></div>
      <div className="flex items-center justify-between text-sm font-semibold"><span>시작 시간</span><div className="flex items-center gap-1"><select aria-label="시작 시간 시" disabled={style === "loose"} value={start.slice(0, 2)} onChange={(event) => setStart(`${event.target.value}:${start.slice(3)}`)} className="rounded-lg border border-input bg-background px-2 py-2 text-foreground disabled:opacity-50">{Array.from({ length: 24 }, (_, hour) => <option key={hour} value={String(hour).padStart(2, "0")}>{String(hour).padStart(2, "0")}시</option>)}</select><select aria-label="시작 시간 분" disabled={style === "loose"} value={start.slice(3)} onChange={(event) => setStart(`${start.slice(0, 2)}:${event.target.value}`)} className="rounded-lg border border-input bg-background px-2 py-2 text-foreground disabled:opacity-50">{Array.from({ length: 60 }, (_, minute) => <option key={minute} value={String(minute).padStart(2, "0")}>{String(minute).padStart(2, "0")}분</option>)}</select></div></div>
    </div>
    {!saved.length && <p className="mt-5 rounded-2xl bg-accent p-4 text-sm leading-relaxed text-accent-foreground">샘플 일정이에요. 장소를 저장하면 내 일정이 만들어져요.</p>}
    {itinerary.length > days && <p className="mt-4 text-sm text-muted-foreground">도시별 일정과 테마파크 하루, 하루 최대 5곳을 지키려면 {itinerary.length}일이 필요해요.</p>}
    {itinerary.length < days && <p className="mt-4 text-sm text-muted-foreground">장소가 없는 날은 자유롭게 보내세요.</p>}
    <div className="mt-8 space-y-10">{itinerary.map((day, dayIndex) => <section key={`${day.city}-${dayIndex}`} className="border-b border-border pb-7">
      <div className="flex items-center justify-between gap-2"><h2 className="text-xl font-bold">{dayIndex + 1}일차 · {getCity(day.city)?.name}</h2><Button asChild variant="outline" size="sm"><a href={dayRouteUrl(day.places)} target="_blank" rel="noreferrer"><RouteIcon />오늘 경로 열기</a></Button></div>
      {style === "loose" && <p className="mt-2 text-sm text-muted-foreground">여유롭게 즐기세요</p>}
      {style === "timed" ? <ol className="mt-6">{dayTimeline(day.places, start).map(({ place, from, to }, index) => <li key={place.id} className="relative ml-1 border-l-2 border-primary/25 pb-3 pl-5"><span className="absolute -left-[6px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary" /><p className="text-sm font-semibold text-primary">{from}–{to}</p><h3 className="mt-1 font-bold">{place.name}</h3><p className="mt-1 text-xs text-muted-foreground">{place.area} · 머무름 {place.stayMin}분</p><PlaceMapLink place={place} />{index < day.places.length - 1 && <p className="py-3 text-xs text-muted-foreground">이동 약 25분</p>}</li>)}</ol> : <div className="mt-6 space-y-6">{(["오전", "오후", "저녁"] as const).map((block) => <section key={block}><h3 className="mb-3 text-sm font-bold text-primary">{block}</h3><div className="space-y-4">{day.places.filter((place) => looseBlock(place) === block).map((place) => <article key={place.id} className="border-l-2 border-border pl-4"><h4 className="font-semibold">{place.name}</h4><p className="mt-1 text-xs text-muted-foreground">{place.area}</p><PlaceMapLink place={place} /></article>)}{!day.places.some((place) => looseBlock(place) === block) && <p className="text-sm text-muted-foreground">자유롭게 쉬어가요.</p>}</div></section>)}</div>}
    </section>)}</div>
  </div>;
}
