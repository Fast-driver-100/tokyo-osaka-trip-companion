import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AREAS, STAY_FOOTNOTE, TRAVEL_STYLES } from "@/data/osakaStay";
import { ConfiguredLink } from "@/components/ConfiguredLink";
import { LINKS } from "@/config/links";
import { mapSearchUrl } from "@/lib/maps";
import { plainLabel } from "@/lib/stay";

export const Route = createFileRoute("/stay/$id")({
  loader: ({ params }) => { const area = AREAS.find((item) => item.id === params.id); if (!area) throw notFound(); return area; },
  head: ({ loaderData }) => ({ meta: [
    { title: `${loaderData?.name ?? "숙소 동네"} 숙소 위치 — 제이워크` }, { name: "description", content: loaderData?.oneLiner ?? "오사카 숙소 동네 안내" },
    { property: "og:title", content: `${loaderData?.name ?? "숙소 동네"} 숙소 위치 — 제이워크` }, { property: "og:description", content: loaderData?.oneLiner ?? "오사카 숙소 동네 안내" },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }), component: StayDetail,
});
const priceLabel = { 1: "저렴한 편", 2: "보통", 3: "비싼 편" } as const;

function Block({ title, children, tone }: { title: string; children: ReactNode; tone?: "go" | "avoid" }) {
  const bar = tone === "go" ? "border-primary" : tone === "avoid" ? "border-destructive" : "border-foreground";
  return <section className={`mt-10 border-t-[3px] pt-3.5 ${bar}`}><h2 className={`text-heading ${tone === "avoid" ? "text-destructive" : ""}`}>{title}</h2><div className="mt-3">{children}</div></section>;
}

function StayDetail() {
  const area = Route.useLoaderData();
  const avoid = area.tier === "비추천";
  return <div className="pb-44">
    <div className="px-5 pt-3"><Button asChild variant="ghost" className="-ml-3 min-h-11 px-3 text-muted-foreground"><Link to="/stay/areas"><ArrowLeft />전체 동네</Link></Button></div>
    <header className="mx-5 mt-2 overflow-hidden rounded-md border-2 border-foreground bg-card">
      <div className="px-5 pb-4 pt-5">
        <p className={`text-xs font-bold ${avoid ? "text-destructive" : "text-primary"}`}>{area.tier}</p>
        <h1 className="mt-1 text-[2.5rem] font-extrabold leading-none tracking-[-0.05em]">{area.name}</h1>
        <p className="mt-2 text-sm font-semibold tracking-[0.04em] text-muted-foreground" lang="ja">{area.nameJa}</p>
      </div>
      <div className={`flex items-center justify-between px-5 py-2 text-xs font-bold ${avoid ? "bg-destructive text-destructive-foreground" : "bg-primary text-primary-foreground"}`}><span>숙박비 {priceLabel[area.priceTier]}</span>{area.priceNote && <span className="font-medium opacity-90">{area.priceNote}</span>}</div>
    </header>
    <div className="px-5">
      <p className="mt-6 text-body">{area.oneLiner}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">{area.styles.map((style) => <span key={style} className="rounded-sm bg-secondary px-2 py-1 text-xs font-semibold text-secondary-foreground">{plainLabel(TRAVEL_STYLES.find((item) => item.id === style)?.label ?? "")}</span>)}</div>
      <Block title="이 블록에 잡으세요" tone="go"><p className="text-sm leading-relaxed">{area.bestSpot}</p><Button asChild variant="outline" className="mt-4 h-11 w-full"><a href={mapSearchUrl(area.mapQuery)} target="_blank" rel="noopener noreferrer">구글맵에서 위치 보기<ExternalLink /></a></Button></Block>
      <Block title="여기는 피하세요" tone="avoid"><p className="text-sm leading-relaxed">{area.avoidSpot}</p></Block>
      <Block title="걸어서 갈 수 있는 곳"><ul className="rows">{area.walkable.map((item) => <li key={item} className="py-3 text-sm leading-relaxed">{item}</li>)}</ul></Block>
      <Block title="이 동네에서 보내는 하루"><ol className="space-y-4">{area.dayPlans.map((plan, i) => <li key={plan} className="flex gap-3 text-sm leading-relaxed"><span className="w-5 shrink-0 font-extrabold tabular-nums text-primary">{i + 1}</span><span>{plan}</span></li>)}</ol></Block>
      <Block title="공항에서 오는 법"><p className="text-sm leading-relaxed">{area.airport}</p></Block>
      <Block title="근교 갈 때"><p className="text-sm leading-relaxed">{area.nearby}</p></Block>
      <Block title="좋은 점과 아쉬운 점"><div className="grid grid-cols-2 gap-4"><ul className="space-y-3">{area.pros.map((item) => <li key={item} className="text-sm leading-relaxed"><span className="mr-1 font-bold text-primary">+</span>{item}</li>)}</ul><ul className="space-y-3 border-l border-border pl-4">{area.cons.map((item) => <li key={item} className="text-sm leading-relaxed"><span className="mr-1 font-bold text-destructive">−</span>{item}</li>)}</ul></div></Block>
      <Block title="누구에게 맞나"><p className="text-xs font-bold text-primary">잘 맞아요</p><p className="mt-1 text-sm leading-relaxed">{area.goodFor}</p><p className="mt-4 text-xs font-bold text-destructive">안 맞아요</p><p className="mt-1 text-sm leading-relaxed">{area.notFor}</p></Block>
      <Block title="밤에는"><p className="text-sm leading-relaxed">{area.nightVibe}</p></Block>
      <p className="mt-10 text-[11px] leading-relaxed text-muted-foreground">{STAY_FOOTNOTE}</p>
    </div>
    {(LINKS.agoda || LINKS.myrealtrip) && <div className="fixed bottom-[calc(var(--tabbar-height)+env(safe-area-inset-bottom))] left-1/2 z-20 w-full max-w-md -translate-x-1/2 border-t border-foreground/10 bg-background/95 px-5 py-3 shadow-soft backdrop-blur-xl"><div className="grid grid-cols-2 gap-2"><ConfiguredLink name="agoda" label="아고다에서 보기" variant="default" icon={<ExternalLink />} className="h-12 w-full" /><ConfiguredLink name="myrealtrip" label="마이리얼트립에서 보기" icon={<ExternalLink />} className="h-12 w-full" /></div></div>}
  </div>;
}
