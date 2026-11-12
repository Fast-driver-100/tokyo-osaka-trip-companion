import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { catStyle } from "@/components/PlaceCard";
import { CourseRow } from "@/components/CourseRow";
import { PlaceBadges } from "@/components/PlaceBadges";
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
  return <div className="px-5 pb-20 pt-6">
    <h1 className="text-2xl font-bold">저장한 곳</h1><p className="mt-2 text-sm text-muted-foreground" aria-live="polite">{saved.length}곳 저장했어요</p>
    {saved.length > 0 && saved.length <= 2 && <aside className="mt-5"><p className="text-sm text-muted-foreground">저장한 곳이 {saved.length}곳이에요. 추천 코스로 채워볼까요?</p><CourseRow className="mt-4" inset={false} /></aside>}
    {!saved.length ? <div className="py-16 text-center"><Heart className="mx-auto mb-5 h-10 w-10 text-primary" /><p className="leading-relaxed">아직 저장한 곳이 없어요. 브리핑에서 하트를 눌러보세요.</p><Button asChild className="mt-6 h-12 rounded-2xl"><Link to="/briefing/$id" params={{ id: "osaka" }}>브리핑 시작하기</Link></Button></div> : <>
      <div className="mt-7 space-y-9">{cities.map((city) => {
        const places = city.places.filter((place) => saved.includes(place.id));
        if (!places.length) return null;
        return <section key={city.id}><h2 className="border-b border-border pb-3 text-xl font-bold">{city.name}</h2><div className="space-y-5 pt-4">{areaOrder(city.id).map((area) => {
          const areaPlaces = places.filter((place) => place.area === area);
          return areaPlaces.length ? <section key={area}><h3 className="mb-2 text-sm font-semibold text-muted-foreground">{area}</h3><ul className="space-y-2">{areaPlaces.map((place) => {
            const { icon: Icon, cls } = catStyle[place.category];
            return <li key={place.id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3"><span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${cls}`}><Icon className="h-5 w-5" /></span><div className="min-w-0 flex-1"><p className="font-semibold">{place.name}</p><p className="mt-1 text-xs text-muted-foreground">머무름 {place.stayMin}분</p><PlaceBadges place={place} tags /></div><Button variant="ghost" size="icon" onClick={() => toggle(place.id)} aria-label={`${place.name} 삭제`} title="삭제"><Trash2 /></Button></li>;
          })}</ul></section> : null;
        })}</div></section>;
      })}</div>
      <div className="fixed bottom-[65px] left-1/2 z-20 w-full max-w-md -translate-x-1/2 border-t border-border bg-background/95 px-5 py-3 backdrop-blur"><Button asChild className="h-12 w-full rounded-2xl"><Link to="/itinerary">일정 만들기</Link></Button></div>
    </>}
    <Button variant="ghost" className="mt-6 text-sm text-muted-foreground" disabled={!saved.length} onClick={() => { if (window.confirm("저장한 장소를 모두 지울까요?")) clear(); }}>저장 목록 비우기</Button>
  </div>;
}
