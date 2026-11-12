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
  return <div className="px-5 pb-6 pt-4"><Button asChild variant="ghost" className="min-h-11 px-0"><Link to="/stay"><ArrowLeft />숙소 위치 추천</Link></Button><h1 className="mt-4 text-2xl font-bold">전체 동네 보기</h1>
    {TIER_GROUPS.map(({ tier, title }) => tier === "비추천" ? <details key={tier} className="group mt-8 border-t border-border pt-5"><summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-lg font-bold [&::-webkit-details-marker]:hidden">{title}<ChevronDown className="h-4 w-4 group-open:rotate-180" /></summary><div className="mt-4 space-y-4">{AREAS.filter((area) => area.tier === tier).map((area) => <StayAreaCard key={area.id} area={area} />)}</div></details> : <section key={tier} className="mt-8"><h2 className="text-lg font-bold">{title}</h2><div className="mt-4 space-y-4">{AREAS.filter((area) => area.tier === tier).map((area) => <StayAreaCard key={area.id} area={area} />)}</div></section>)}
  </div>;
}