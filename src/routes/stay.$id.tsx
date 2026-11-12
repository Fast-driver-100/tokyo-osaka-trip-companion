import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AREAS, STAY_FOOTNOTE, TRAVEL_STYLES } from "@/data/osakaStay";
import { AFFILIATE_LINKS } from "@/config/stay-links";
import { stayMapUrl } from "@/lib/stay";

export const Route = createFileRoute("/stay/$id")({
  loader: ({ params }) => { const area = AREAS.find((item) => item.id === params.id); if (!area) throw notFound(); return area; },
  head: ({ loaderData }) => ({ meta: [
    { title: `${loaderData?.name ?? "숙소 동네"} 숙소 위치 — 제이워크` }, { name: "description", content: loaderData?.oneLiner ?? "오사카 숙소 동네 안내" },
    { property: "og:title", content: `${loaderData?.name ?? "숙소 동네"} 숙소 위치 — 제이워크` }, { property: "og:description", content: loaderData?.oneLiner ?? "오사카 숙소 동네 안내" },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }), component: StayDetail,
});
function StayDetail() {
  const area = Route.useLoaderData();
  return <div className="px-5 pb-40 pt-4">
    <Button asChild variant="ghost" className="min-h-11 px-0"><Link to="/stay/areas"><ArrowLeft />전체 동네 보기</Link></Button>
    <header className="mt-4"><h1 className="text-2xl font-bold leading-snug">{area.name}</h1><p className="mt-1 text-sm text-muted-foreground" lang="ja">{area.nameJa}</p><div className="mt-4 flex items-center justify-between"><span className={area.tier === "비추천" ? "rounded-lg bg-destructive/10 px-3 py-1 text-sm font-semibold text-destructive" : "rounded-lg bg-primary/10 px-3 py-1 text-sm font-semibold text-primary"}>{area.tier}</span><span>{"💰".repeat(area.priceTier)}</span></div><p className="mt-4 text-base leading-relaxed">{area.oneLiner}</p></header>
    {area.priceNote && <p className="mt-2 text-right text-xs text-muted-foreground">{area.priceNote}</p>}
    <section className="mt-8"><h2 className="text-lg font-bold">이런 여행이면 여기</h2><div className="mt-3 flex flex-wrap gap-2">{area.styles.map((style) => <span key={style} className="rounded-lg bg-muted px-3 py-2 text-sm">{TRAVEL_STYLES.find((item) => item.id === style)?.label}</span>)}</div></section>
    <section className="mt-8 border-l-4 border-primary bg-primary/5 p-4"><h2 className="text-lg font-bold text-primary">📍 여기에 잡으세요</h2><p className="mt-3 text-sm leading-relaxed">{area.bestSpot}</p><Button asChild className="mt-4 h-12 w-full rounded-2xl"><a href={stayMapUrl(area.mapQuery)} target="_blank" rel="noopener noreferrer">구글맵에서 보기<ExternalLink /></a></Button></section>
    <section className="mt-6 border-l-4 border-destructive bg-destructive/5 p-4"><h2 className="text-lg font-bold text-destructive">🚫 여기는 피하세요</h2><p className="mt-3 text-sm leading-relaxed">{area.avoidSpot}</p></section>
    <section className="mt-8"><h2 className="text-lg font-bold">🚶 걸어서 갈 수 있는 곳</h2><ul className="mt-3 divide-y divide-border">{area.walkable.map((item) => <li key={item} className="py-3 text-sm leading-relaxed">{item}</li>)}</ul></section>
    <section className="mt-8"><h2 className="text-lg font-bold">하루 동선 예시</h2><ol className="mt-3 space-y-4">{area.dayPlans.map((plan, i) => <li key={plan} className="border-l-2 border-primary/40 pl-4 text-sm leading-relaxed"><span className="mb-1 block text-xs font-semibold text-primary">{i + 1}</span>{plan}</li>)}</ol></section>
    <section className="mt-8 border-y border-border py-5"><h2 className="text-lg font-bold">✈️ 공항에서 오는 법</h2><p className="mt-3 text-sm leading-relaxed">{area.airport}</p><p className="mt-4 text-[11px] leading-relaxed text-muted-foreground">{STAY_FOOTNOTE}</p></section>
    <section className="mt-8"><h2 className="text-lg font-bold">근교 이동</h2><p className="mt-3 text-sm leading-relaxed">{area.nearby}</p></section>
    <section className="mt-8"><h2 className="text-lg font-bold">장점 / 단점</h2><div className="mt-4 grid grid-cols-2 gap-4"><ul className="space-y-3">{area.pros.map((item) => <li key={item} className="text-sm leading-relaxed"><span className="mr-1 text-primary">＋</span>{item}</li>)}</ul><ul className="space-y-3 border-l border-border pl-4">{area.cons.map((item) => <li key={item} className="text-sm leading-relaxed"><span className="mr-1 text-destructive">−</span>{item}</li>)}</ul></div></section>
    <section className="mt-8"><h2 className="text-lg font-bold">추천해요 / 비추천해요</h2><h3 className="mt-4 text-sm font-semibold text-primary">추천해요</h3><p className="mt-2 text-sm leading-relaxed">{area.goodFor}</p><h3 className="mt-4 text-sm font-semibold text-destructive">비추천해요</h3><p className="mt-2 text-sm leading-relaxed">{area.notFor}</p></section>
    <section className="mt-8"><h2 className="text-lg font-bold">밤 분위기</h2><p className="mt-3 text-sm leading-relaxed">{area.nightVibe}</p></section>
    <p className="mt-8 text-[11px] leading-relaxed text-muted-foreground">{STAY_FOOTNOTE}</p>
    <div className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] left-1/2 z-20 w-full max-w-md -translate-x-1/2 border-t border-border bg-background/95 px-5 py-3 backdrop-blur"><div className="flex flex-col gap-2"><Button asChild className="h-12 w-full rounded-2xl"><a href={AFFILIATE_LINKS.agoda} target="_blank" rel="noopener noreferrer">아고다에서 숙소 보기<ExternalLink /></a></Button><Button asChild variant="outline" className="h-12 w-full rounded-2xl"><a href={AFFILIATE_LINKS.myrealtrip} target="_blank" rel="noopener noreferrer">마이리얼트립에서 숙소 보기<ExternalLink /></a></Button></div></div>
  </div>;
}