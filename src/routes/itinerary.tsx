import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { MapPin, Minus, Plus, ArrowUp, ArrowDown, Trash2, Copy, RotateCcw, Route as RouteIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSaved } from "@/context/SavedContext";
import { getCity, type Place } from "@/data/cities";
import { buildItinerary, canJoinDay, editItinerary, gapText, itineraryText, dayRouteUrl, dayTimeline, maxStay, mealBlocks, dayIsBusy } from "@/lib/itinerary";
import { mapSearchUrl } from "@/lib/maps";

import { changeStay, hydrateDays, makeItineraryState, regenerateState, savedChanged, validItineraryState } from "@/lib/itinerary-state";
import { readStorage, writeStorage } from "@/lib/storage";
import { trackEvent } from "@/lib/track";
import { toast } from "sonner";
import { PlaceBadges } from "@/components/PlaceBadges";
import { CourseRow } from "@/components/CourseRow";
import { Chip } from "@/components/Chip";

export const Route = createFileRoute("/itinerary")({
  head: () => ({
    meta: [
      { title: "내 일정 — 제이워크" },
      { name: "description", content: "저장한 장소로 짠 여행 일정이에요." },
      { property: "og:title", content: "내 일정 — 제이워크" },
      { property: "og:description", content: "저장한 장소로 짠 여행 일정이에요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ItineraryPage,
});

const jaCity: Record<string, string> = { osaka: "大阪", tokyo: "東京" };
const selectClass = "h-10 rounded-md border border-input bg-background px-2 text-sm font-semibold text-foreground disabled:opacity-40";

function PlaceMapLink({ place }: { place: Place }) {
  return <a href={mapSearchUrl(place.mapQuery)} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("map_open", { place_id: place.id })} className="inline-flex min-h-10 items-center gap-1 text-xs font-bold text-primary underline-offset-4 hover:underline"><MapPin className="h-3.5 w-3.5" />지도</a>;
}

function PlaceHead({ place }: { place: Place }) {
  return <>
    <h4 className="text-[1.0625rem] font-extrabold leading-snug tracking-[-0.03em]">{place.name}</h4>
    {place.nameJa && <p className="text-ja" lang="ja">{place.nameJa}</p>}
    <p className="mt-1 text-xs text-muted-foreground">{place.area}</p>
  </>;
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
    const { courseId: _course, ...rest } = s;
    return { ...rest, days, daysTouched: true, itinerary };
  });
  const setStyle = (style: "timed" | "loose") => {
    if (style !== state.style) trackEvent("itinerary_style_toggle", { style });
    setState((s) => ({ ...s, style }));
  };
  const setStart = (start: string) => setState((s) => ({ ...s, start }));
  const regenerate = () => {
    if (!window.confirm("수정한 일정이 사라져요. 다시 만들까요?")) return;
    setState(regenerateState(state, saved));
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
    const canMove = itinerary.some((target, i) => i !== dayIndex && canJoinDay(place, target));
    return <div className="mt-3 flex flex-wrap items-center gap-x-1 gap-y-2">
      <div className="mr-auto flex items-center rounded-md border border-input">
        <button type="button" className="flex h-9 w-9 items-center justify-center disabled:opacity-30" disabled={place.stayMin <= 15} aria-label={`${place.name} 머무는 시간 15분 줄이기`} onClick={() => setState((s) => changeStay(s, place, -15))}><Minus className="h-3.5 w-3.5" /></button>
        <span className="min-w-[3.5rem] text-center text-xs font-bold tabular-nums">{place.stayMin}분</span>
        <button type="button" className="flex h-9 w-9 items-center justify-center disabled:opacity-30" disabled={place.stayMin >= maxStay(place)} aria-label={`${place.name} 머무는 시간 15분 늘리기`} onClick={() => setState((s) => changeStay(s, place, 15))}><Plus className="h-3.5 w-3.5" /></button>
      </div>
      <Button variant="ghost" size="icon" disabled={index === 0} aria-label={`${place.name} 위로 이동`} title="위로" onClick={() => edit("up")}><ArrowUp /></Button>
      <Button variant="ghost" size="icon" disabled={index === day.places.length - 1} aria-label={`${place.name} 아래로 이동`} title="아래로" onClick={() => edit("down")}><ArrowDown /></Button>
      <Button variant="ghost" size="icon" aria-label={`${place.name} 일정에서 빼기`} title="빼기" onClick={() => edit("delete")}><Trash2 /></Button>
      {canMove && <select aria-label={`${place.name} 다른 날로 옮기기`} value="" onChange={(event) => { if (event.target.value !== "") edit(Number(event.target.value)); }} className="h-9 rounded-md border border-dashed border-input bg-transparent px-2 text-xs font-medium text-muted-foreground"><option value="">다른 날로 옮기기</option>{itinerary.map((day, target) => target !== dayIndex && canJoinDay(place, day) ? <option key={target} value={target}>{target + 1}일차로</option> : null)}</select>}
    </div>;
  };
  const placeCount = itinerary.flatMap((day) => day.places).length;
  return <div className="px-5 pb-6 pt-7">
    <h1 className="text-display">내 일정</h1>
    <p className="mt-3 text-body text-muted-foreground">저장한 곳으로 짠 일정이에요. 순서, 날짜, 머무는 시간은 여기서 바로 고칠 수 있어요.</p>
    {loaded && savedChanged(saved, state.savedSnapshot) && <p role="status" className="mt-5 border-l-2 border-primary/60 pl-3 text-sm leading-relaxed">저장 목록이 바뀌었어요. 아래 ‘다시 짜기’를 누르면 반영돼요.</p>}

    <section className="rule-top mt-9" aria-label="일정 조건">
      <div className="rows">
        <div className="flex min-h-14 items-center justify-between py-2"><span className="text-sm font-bold">며칠</span><div className="flex items-center rounded-md border border-input"><button type="button" className="flex h-10 w-10 items-center justify-center disabled:opacity-30" disabled={!loaded || days === 1} aria-label="여행 일수 줄이기" onClick={() => setDays((value) => value - 1)}><Minus className="h-4 w-4" /></button><span className="w-12 text-center text-base font-extrabold tabular-nums">{days}일</span><button type="button" className="flex h-10 w-10 items-center justify-center disabled:opacity-30" disabled={!loaded || days === 5} aria-label="여행 일수 늘리기" onClick={() => setDays((value) => value + 1)}><Plus className="h-4 w-4" /></button></div></div>
        <div className="py-3"><span className="text-sm font-bold">짜는 방식</span><div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="일정 스타일"><Chip selected={style === "timed"} onClick={() => setStyle("timed")} className="justify-center">시간까지 정해서</Chip><Chip selected={style === "loose"} onClick={() => setStyle("loose")} className="justify-center">시간 빼고 느슨하게</Chip></div></div>
        {style === "timed" && <div className="flex min-h-14 items-center justify-between py-2"><span className="text-sm font-bold">출발 시각</span><div className="flex items-center gap-1"><select aria-label="시작 시간 시" value={start.slice(0, 2)} onChange={(event) => setStart(`${event.target.value}:${start.slice(3)}`)} className={selectClass}>{Array.from({ length: 24 }, (_, hour) => <option key={hour} value={String(hour).padStart(2, "0")}>{String(hour).padStart(2, "0")}시</option>)}</select><select aria-label="시작 시간 분" value={start.slice(3)} onChange={(event) => setStart(`${start.slice(0, 2)}:${event.target.value}`)} className={selectClass}>{Array.from({ length: 60 }, (_, minute) => <option key={minute} value={String(minute).padStart(2, "0")}>{String(minute).padStart(2, "0")}분</option>)}</select></div></div>}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2"><Button variant="outline" className="h-11" onClick={regenerate} disabled={!loaded}><RotateCcw />다시 짜기</Button><Button variant="outline" className="h-11" onClick={copy} disabled={!loaded}><Copy />텍스트로 복사</Button></div>
    </section>

    {loaded && days > placeCount && itinerary.length > 0 && <p className="mt-5 text-sm leading-relaxed text-muted-foreground">장소가 {placeCount}곳뿐이라 {placeCount}일로 짰어요. 더 저장하면 날이 늘어나요.</p>}
    {itinerary.length > days && <p className="mt-5 text-sm leading-relaxed text-muted-foreground">도시를 나누고, 테마파크는 하루를 통으로 쓰고, 하루 5곳과 밤 10시를 넘기지 않게 하다 보니 {itinerary.length}일이 됐어요.</p>}
    {loaded && saved.length > 0 && saved.length <= 2 && <aside className="mt-8"><p className="border-l-2 border-primary/60 pl-3 text-sm leading-relaxed">저장한 곳이 {saved.length}곳밖에 없어요. 아래 코스를 고르면 나머지가 채워져요.</p><CourseRow className="mt-4" inset={false} onApplied={setState} /></aside>}
    {!state.savedSnapshot.length && <aside className="mt-8"><p className="border-l-2 border-primary/60 pl-3 text-sm leading-relaxed">아직 저장한 곳이 없어서 예시 일정을 보여 드려요. 장소를 저장하거나 코스를 고르면 내 일정으로 바뀌어요.</p><CourseRow className="mt-4" onApplied={setState} /></aside>}

    <div className="mt-12 space-y-14">{itinerary.map((day, dayIndex) => <section key={`${day.city}-${dayIndex}`} aria-labelledby={`day-${dayIndex}`}>
      <header className="flex items-end justify-between gap-3 border-b-[3px] border-foreground pb-3">
        <div>
          <p className="text-xs font-bold text-primary">{getCity(day.city)?.name} <span lang="ja" className="font-medium text-muted-foreground">{jaCity[day.city]}</span></p>
          <h2 id={`day-${dayIndex}`} className="mt-0.5 text-[2.25rem] font-extrabold leading-none tracking-[-0.05em]">{dayIndex + 1}일차</h2>
        </div>
        {day.places.length >= 2 && <Button asChild variant="outline" size="sm" className="shrink-0"><a href={dayRouteUrl(day.places)} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("map_open", { day: dayIndex + 1 })}><RouteIcon />이날 동선 지도</a></Button>}
      </header>
      {dayIsBusy(day.places, style, start) && <p className="mt-3 border-l-2 border-destructive/70 pl-3 text-sm leading-relaxed">이날은 빡빡해요. 한두 곳을 다른 날로 옮기거나 빼 보세요.</p>}
      {style === "timed" ? <ol className="mt-2">{dayTimeline(day.places, start).map(({ place, from, to, gap }, index) => <li key={place.id}>
        {gap > 0 && <p className="ml-[4.25rem] border-b border-dashed border-border py-2.5 text-xs text-muted-foreground">{gapText(index, gap, from)}</p>}
        <div className="flex gap-3 border-b border-border py-4">
          <div className="w-14 shrink-0 pt-0.5 tabular-nums"><p className="text-base font-extrabold leading-tight tracking-[-0.03em]">{from}</p><p className="text-xs text-muted-foreground">~{to}</p></div>
          <div className="min-w-0 flex-1"><PlaceHead place={place} /><PlaceBadges place={place} tags /><PlaceMapLink place={place} />{controls(dayIndex, place)}</div>
        </div>
        {index < day.places.length - 1 && <p className="ml-[4.25rem] py-2 text-xs text-muted-foreground">다음 곳까지 이동 25분쯤 잡았어요</p>}
      </li>)}</ol> : <div className="mt-2">{(["오전", "오후", "저녁"] as const).filter((block) => mealBlocks(day.places).includes(block)).map((block) => <section key={block} className="flex gap-3 border-b border-border py-4">
        <h3 className="w-14 shrink-0 pt-0.5 text-base font-extrabold tracking-[-0.03em]">{block}</h3>
        <div className="rows min-w-0 flex-1">{day.places.filter((_, index) => mealBlocks(day.places)[index] === block).map((place) => <article key={place.id} className="py-3 first:pt-0 last:pb-0"><PlaceHead place={place} /><PlaceBadges place={place} tags /><PlaceMapLink place={place} />{controls(dayIndex, place)}</article>)}</div>
      </section>)}</div>}
    </section>)}</div>
  </div>;
}
