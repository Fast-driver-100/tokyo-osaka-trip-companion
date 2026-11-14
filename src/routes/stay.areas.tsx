import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StayAreaCard } from "@/components/StayAreaCard";
import { AREAS, TIER_GROUPS } from "@/data/osakaStay";

export const Route = createFileRoute("/stay/areas")({
  head: () => ({ meta: [
    { title: "오사카 숙소 전체 동네 — 제이워크" }, { name: "description", content: "오사카 숙소 동네 17곳을 국룰, 준국룰, 목적형, 비추천으로 나누어 비교해보세요." },
    { property: "og:title", content: "오사카 숙소 전체 동네 — 제이워크" }, { property: "og:description", content: "숙소 위치와 상대적인 가격대, 동네별 장단점을 살펴보세요." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }), component: StayAreas,
});
function StayAreas() {
  return <div className="px-5 pb-6 pt-3"><Button asChild variant="ghost" className="-ml-3 min-h-11 px-3 text-muted-foreground"><Link to="/stay"><ArrowLeft />조건으로 고르기</Link></Button><h1 className="mt-3 text-display">오사카 숙소 동네<br />{AREAS.length}곳</h1><p className="mt-3 text-body text-muted-foreground">위에서부터 무난한 순서예요. 비추천 동네는 접어 뒀어요.</p>
    {TIER_GROUPS.map(({ tier, title }) => { const areas = AREAS.filter((area) => area.tier === tier); return tier === "비추천" ? <details key={tier} className="group mt-10 border-t-[3px] border-foreground/30 pt-1"><summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-heading text-muted-foreground [&::-webkit-details-marker]:hidden"><span>{title} <span className="tabular-nums">{areas.length}</span></span><ChevronDown className="h-4 w-4 group-open:rotate-180" /></summary><div className="rows">{areas.map((area) => <StayAreaCard key={area.id} area={area} />)}</div></details> : <section key={tier} className="rule-top mt-10"><h2 className="text-heading">{title} <span className="font-semibold tabular-nums text-muted-foreground">{areas.length}</span></h2><div className="rows mt-1">{areas.map((area) => <StayAreaCard key={area.id} area={area} />)}</div></section>; })}
  </div>;
}
