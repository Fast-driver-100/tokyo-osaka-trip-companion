import { createFileRoute, Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { catStyle } from "@/components/PlaceCard";
import { CourseRow } from "@/components/CourseRow";
import { PlaceBadges } from "@/components/PlaceBadges";
import { PlaceMapLink } from "@/components/PlaceMapLink";
import { useSaved } from "@/context/SavedContext";
import { areaOrder, cities } from "@/data/cities";

export const Route = createFileRoute("/saved")({
  head: () => ({
    meta: [
      { title: "저장 — 제이워크" },
      { name: "description", content: "제이워크 저장 화면" },
      { property: "og:title", content: "저장 — 제이워크" },
      { property: "og:description", content: "제이워크 저장 화면" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SavedPage,
});

function SavedPage() {
  const { saved, toggle, clear } = useSaved();
  return <div className="px-5 pb-28 pt-7">
    <h1 className="text-display">저장한 곳</h1>
    <p className="mt-2 text-sm font-semibold tabular-nums text-muted-foreground" aria-live="polite">{saved.length ? `${saved.length}곳` : "아직 없어요"}</p>
    {!saved.length && <div className="mt-8 rule-top">
      <p className="text-body">도시 가이드나 브리핑에서 장소 옆 하트를 누르면 여기 모여요. 모인 곳으로 일정을 짜 드려요.</p>
      <div className="mt-5 grid gap-2">
        <Button asChild className="h-12"><Link to="/briefing/$id" params={{ id: "osaka" }}>브리핑에서 고르기</Link></Button>
        <Button asChild variant="outline" className="h-12"><Link to="/city/$id" params={{ id: "osaka" }}>오사카 가이드에서 고르기</Link></Button>
      </div>
    </div>}
    {saved.length > 0 && saved.length <= 2 && <aside className="mt-6"><p className="text-sm text-muted-foreground">{saved.length}곳으로는 하루가 금방 끝나요. 추천 코스를 더하면 일정이 꽉 차요.</p><CourseRow className="mt-4" inset={false} /></aside>}
    {saved.length > 0 && <>
      <div className="mt-8 space-y-12">{cities.map((city) => {
        const places = city.places.filter((place) => saved.includes(place.id));
        if (!places.length) return null;
        return <section key={city.id}><h2 className="rule-top text-title">{city.name}<span className="ml-2 text-base font-bold tabular-nums text-muted-foreground">{places.length}</span></h2><div className="mt-4 space-y-6">{areaOrder(city.id).map((area) => {
          const areaPlaces = places.filter((place) => place.area === area);
          return areaPlaces.length ? <section key={area}><h3 className="border-b border-foreground pb-1.5 text-sm font-bold">{area}</h3><ul className="rows">{areaPlaces.map((place) => {
            const { icon: Icon, cls } = catStyle[place.category];
            return <li key={place.id} className="flex items-center gap-3 py-3"><span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${cls}`}><Icon className="h-4 w-4 text-foreground/70" strokeWidth={1.75} /></span><div className="min-w-0 flex-1"><p className="font-bold leading-snug tracking-[-0.02em]">{place.name}</p><p className="mt-0.5 text-xs text-muted-foreground">약 {place.stayMin}분</p><PlaceBadges place={place} tags /></div><PlaceMapLink place={place} className="h-11 shrink-0 px-1" /><Button variant="ghost" size="icon" className="h-11 w-11 text-muted-foreground" onClick={() => toggle(place.id)} aria-label={`${place.name} 저장 해제`} title="저장 해제"><X /></Button></li>;
          })}</ul></section> : null;
        })}</div></section>;
      })}</div>
      <div className="fixed bottom-[calc(var(--tabbar-height)+env(safe-area-inset-bottom))] left-1/2 z-20 w-full max-w-md -translate-x-1/2 border-t border-foreground/10 bg-background/95 px-5 py-3 shadow-soft backdrop-blur-xl"><Button asChild className="h-12 w-full"><Link to="/itinerary">{saved.length}곳으로 일정 짜기</Link></Button></div>
      <Button variant="ghost" className="-ml-3 mt-8 text-sm font-semibold text-muted-foreground" onClick={() => { if (window.confirm("저장한 장소를 모두 지울까요?")) clear(); }}>전부 지우기</Button>
    </>}
  </div>;
}
