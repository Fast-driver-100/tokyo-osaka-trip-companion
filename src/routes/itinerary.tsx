import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { MapPin, Minus, Plus, ArrowUp, ArrowDown, Trash2, Copy, RotateCcw, Route as RouteIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSaved } from "@/context/SavedContext";
import { getCity, type Place } from "@/data/cities";
import { buildItinerary, editItinerary, itineraryText, dayRouteUrl, dayTimeline, mealBlocks, dayIsBusy } from "@/lib/itinerary";
import { mapSearchUrl } from "@/lib/maps";

import { changeStay, hydrateDays, makeItineraryState, savedChanged, validItineraryState } from "@/lib/itinerary-state";
import { readStorage, writeStorage } from "@/lib/storage";
import { trackEvent } from "@/lib/track";
import { toast } from "sonner";
import { PlaceBadges } from "@/components/PlaceBadges";
import { CourseRow } from "@/components/CourseRow";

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
  return <Button asChild variant="ghost" size="sm" className="mt-1 px-0 text-primary"><a href={mapSearchUrl(place.mapQuery)} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("map_open", { place_id: place.id })}><MapPin />구글맵 열기</a></Button>;
}

function ItineraryPage() {
  const { saved, ready } = useSaved();
  const [state, setState] = useState(() => makeItineraryState([]));
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!ready || loaded) return;
    const fallback = makeItineraryState(saved);
    const stored = readStorage("itinerary", fallback, validItineraryState);
    setState({ ...stored, itinerary: stored.itinerary.filter((day) => day.placeIds.length) });
    setLoaded(true);
    if (stored === fallback) trackEvent("itinerary_create");
  }, [ready, loaded, saved]);
  useEffect(() => { if (loaded) writeStorage("itinerary", state); }, [loaded, state]);
  const { days, style, start } = state;
  const itinerary = hydrateDays(state);
  const setDays = (update: (value: number) => number) => setState((s) => {
    const days = update(s.days);
    const itinerary = buildItinerary(hydrateDays(s).flatMap((day) => day.places), days).map((day) => ({ city: day.city, placeIds: day.places.map((place) => place.id) }));
    return { ...s, days, daysTouched: true, itinerary };
  });
  const setStyle = (style: "timed" | "loose") => {
    if (style !== state.style) trackEvent("itinerary_style_toggle", { style });
    setState((s) => ({ ...s, style }));
  };
  const setStart = (start: string) => setState((s) => ({ ...s, start }));
  const regenerate = () => {
    if (!window.confirm("수정한 일정이 사라져요. 다시 만들까요?")) return;
    setState(makeItineraryState(saved, state.daysTouched ? days : undefined, style, start, state.daysTouched ?? false));
    trackEvent("itinerary_create");
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(itineraryText(itinerary, style, start));
      toast.success("복사했어요");
      trackEvent("itinerary_copy");
    } catch { toast.error("복사하지 못했어요. 다시 시도해 주세요."); }
  };
  const controls = (dayIndex: number, place: Place) => {
    const day = itinerary[dayIndex];
    if (!day) return null;
    const index = day.places.findIndex((item) => item.id === place.id);
    const edit = (action: "up" | "down" | "delete" | number) => setState((s) => ({ ...s, itinerary: editItinerary(hydrateDays(s), dayIndex, index, action).map((day) => ({ city: day.city, placeIds: day.places.map((place) => place.id) })) }));
    return <div className="mt-2 space-y-2">
      <div className="flex flex-wrap items-center gap-2"><span className="text-xs text-muted-foreground">머무는 시간 {place.stayMin}분</span><Button variant="outline" size="icon" className="h-7 w-7" disabled={place.stayMin <= 15} aria-label={`${place.name} 머무는 시간 줄이기`} title="15분 줄이기" onClick={() => setState((s) => changeStay(s, place, -15))}><Minus className="h-3 w-3" /></Button><Button variant="outline" size="icon" className="h-7 w-7" disabled={place.stayMin >= 240} aria-label={`${place.name} 머무는 시간 늘리기`} title="15분 늘리기" onClick={() => setState((s) => changeStay(s, place, 15))}><Plus className="h-3 w-3" /></Button></div>
      <div className="flex flex-wrap items-center gap-1">
      <Button variant="ghost" size="icon" disabled={index === 0} aria-label={`${place.name} 위로 이동`} title="위로 이동" onClick={() => edit("up")}><ArrowUp /></Button>
      <Button variant="ghost" size="icon" disabled={index === day.places.length - 1} aria-label={`${place.name} 아래로 이동`} title="아래로 이동" onClick={() => edit("down")}><ArrowDown /></Button>
      <Button variant="ghost" size="icon" aria-label={`${place.name} 삭제`} title="삭제" onClick={() => edit("delete")}><Trash2 /></Button>
      <select aria-label={`${place.name} 다른 날로 이동`} value="" disabled={place.fullDay || !itinerary.some((target, i) => i !== dayIndex && !target.places.some((p) => p.fullDay))} onChange={(event) => { if (event.target.value !== "") edit(Number(event.target.value)); }} className="min-w-0 rounded-lg border border-input bg-background px-2 py-2 text-xs text-foreground disabled:opacity-50"><option value="">다른 날로 이동</option>{itinerary.map((_, target) => target !== dayIndex && !itinerary[target]?.places.some((p) => p.fullDay) ? <option key={target} value={target}>{target + 1}일차</option> : null)}</select>
      </div>
    </div>;
  };
  return <div className="px-5 pt-6">
    <h1 className="text-2xl font-bold">여행 일정</h1>
    {loaded && savedChanged(saved, state.savedSnapshot) && <p role="status" className="mt-4 text-sm text-muted-foreground">저장 목록이 바뀌었어요. '다시 만들기'를 눌러 반영하세요.</p>}
    <div className="mt-4 flex gap-2"><Button variant="outline" onClick={regenerate} disabled={!loaded}><RotateCcw />다시 만들기</Button><Button variant="outline" onClick={copy} disabled={!loaded}><Copy />일정 복사</Button></div>
    <div className="mt-5 space-y-4 border-y border-border py-4">
      <div className="flex items-center justify-between"><span className="text-sm font-semibold">여행 일수</span><div className="flex items-center gap-3"><Button variant="outline" size="icon" disabled={!loaded || days === 1} aria-label="여행 일수 줄이기" onClick={() => setDays((value) => value - 1)}><Minus /></Button><span className="w-10 text-center font-bold">{days}일</span><Button variant="outline" size="icon" disabled={!loaded || days === 5} aria-label="여행 일수 늘리기" onClick={() => setDays((value) => value + 1)}><Plus /></Button></div></div>
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="일정 스타일"><Button aria-pressed={style === "timed"} onClick={() => setStyle("timed")} variant={style === "timed" ? "default" : "outline"} className="h-auto whitespace-normal px-2 py-3 text-xs">시간 단위 촘촘하게</Button><Button aria-pressed={style === "loose"} onClick={() => setStyle("loose")} variant={style === "loose" ? "default" : "outline"} className="h-auto whitespace-normal px-2 py-3 text-xs">하루 단위 느슨하게</Button></div>
      <div className="flex items-center justify-between text-sm font-semibold"><span>시작 시간</span><div className="flex items-center gap-1"><select aria-label="시작 시간 시" disabled={style === "loose"} value={start.slice(0, 2)} onChange={(event) => setStart(`${event.target.value}:${start.slice(3)}`)} className="rounded-lg border border-input bg-background px-2 py-2 text-foreground disabled:opacity-50">{Array.from({ length: 24 }, (_, hour) => <option key={hour} value={String(hour).padStart(2, "0")}>{String(hour).padStart(2, "0")}시</option>)}</select><select aria-label="시작 시간 분" disabled={style === "loose"} value={start.slice(3)} onChange={(event) => setStart(`${start.slice(0, 2)}:${event.target.value}`)} className="rounded-lg border border-input bg-background px-2 py-2 text-foreground disabled:opacity-50">{Array.from({ length: 60 }, (_, minute) => <option key={minute} value={String(minute).padStart(2, "0")}>{String(minute).padStart(2, "0")}분</option>)}</select></div></div>
    </div>
    {loaded && days > itinerary.flatMap((day) => day.places).length && itinerary.length > 0 && <p className="mt-3 text-sm text-muted-foreground">장소가 {itinerary.flatMap((day) => day.places).length}곳이라 {itinerary.flatMap((day) => day.places).length}일로 만들었어요. 장소를 더 저장하면 일정이 늘어나요.</p>}
    {loaded && saved.length > 0 && saved.length <= 2 && <aside className="mt-5"><p className="text-sm text-muted-foreground">저장한 곳이 {saved.length}곳이에요. 추천 코스로 채워볼까요?</p><CourseRow className="mt-4" inset={false} onApplied={setState} /></aside>}
    {!state.savedSnapshot.length && <div className="-mx-5 mt-5 bg-accent py-4 text-accent-foreground"><p className="px-5 text-sm leading-relaxed">샘플 일정이에요. 장소를 저장하면 내 일정이 만들어져요.</p><CourseRow className="mt-4" onApplied={setState} /></div>}
    {itinerary.length > days && <p className="mt-4 text-sm text-muted-foreground">도시별 일정과 테마파크 하루, 하루 최대 5곳과 여유 시간을 지키려면 {itinerary.length}일이 필요해요.</p>}

    <div className="mt-8 space-y-10">{itinerary.map((day, dayIndex) => <section key={`${day.city}-${dayIndex}`} className="border-b border-border pb-7">
      <div className="flex items-center justify-between gap-2"><h2 className="text-xl font-bold">{dayIndex + 1}일차 · {getCity(day.city)?.name}</h2>{day.places.length >= 2 && <Button asChild variant="outline" size="sm"><a href={dayRouteUrl(day.places)} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("map_open", { day: dayIndex + 1 })}><RouteIcon />오늘 경로 열기</a></Button>}</div>
      {dayIsBusy(day.places, style, start) && <p className="mt-2 text-xs text-muted-foreground">일정이 빡빡해요. 장소를 다른 날로 옮기거나 빼보세요.</p>}
      {style === "loose" && <p className="mt-2 text-sm text-muted-foreground">여유롭게 즐기세요</p>}
      {style === "timed" ? <ol className="mt-6">{dayTimeline(day.places, start).map(({ place, from, to, gap }, index) => <li key={place.id} className="relative ml-1 border-l-2 border-primary/25 pb-3 pl-5"><span className="absolute -left-[6px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary" />{gap > 0 && <p className="mb-3 border-y border-border py-3 text-xs text-muted-foreground">자유 시간 · {gap}분</p>}<p className="text-sm font-semibold text-primary">{from}–{to}</p><h3 className="mt-1 font-bold">{place.name}</h3><p className="mt-1 text-xs text-muted-foreground">{place.area} · 머무름 {place.stayMin}분</p><PlaceBadges place={place} tags /><PlaceMapLink place={place} />{controls(dayIndex, place)}{index < day.places.length - 1 && <p className="py-3 text-xs text-muted-foreground">이동 약 25분 (대략)</p>}</li>)}</ol> : <div className="mt-6 space-y-6">{(["오전", "오후", "저녁"] as const).filter((block) => mealBlocks(day.places).includes(block)).map((block) => <section key={block}><h3 className="mb-3 text-sm font-bold text-primary">{block}</h3><div className="space-y-4">{day.places.filter((_, index) => mealBlocks(day.places)[index] === block).map((place) => <article key={place.id} className="border-l-2 border-border pl-4"><h4 className="font-semibold">{place.name}</h4><p className="mt-1 text-xs text-muted-foreground">{place.area}</p><PlaceBadges place={place} tags /><PlaceMapLink place={place} />{controls(dayIndex, place)}</article>)}</div></section>)}</div>}
    </section>)}</div>
  </div>;
}
