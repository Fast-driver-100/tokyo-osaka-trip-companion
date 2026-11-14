import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StayAreaCard } from "@/components/StayAreaCard";
import { Chip } from "@/components/Chip";
import { AREAS, BETWEEN_SPOTS, LODGING_TAX, MISTAKES, TOP5, TRAVEL_STYLES, type StayTip, type TravelStyleId } from "@/data/osakaStay";
import { plainLabel, recommendStay, toggleStayStyle } from "@/lib/stay";
import { writeStorage } from "@/lib/storage";

export const Route = createFileRoute("/stay/")({
  head: () => ({ meta: [
    { title: "숙소는 어디로 잡아야 할까? — 제이워크" },
    { name: "description", content: "여행 스타일에 맞는 오사카 숙소 동네와 걸어서 돌아갈 수 있는 위치를 골라보세요." },
    { property: "og:title", content: "숙소는 어디로 잡아야 할까? — 제이워크" },
    { property: "og:description", content: "오사카 숙소 동네 추천, 국룰 위치와 예약 전 알아둘 정보." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: StayPage,
});

function TipSection({ title, tips }: { title: string; tips: StayTip[] }) {
  return <details className="group border-b border-border"><summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 py-4 text-heading [&::-webkit-details-marker]:hidden">{title}<ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" /></summary><ol className="space-y-5 pb-6">{tips.map((tip, i) => <li key={tip.title} className="flex gap-3"><span className="w-5 shrink-0 pt-px text-sm font-extrabold tabular-nums text-primary">{i + 1}</span><div><h3 className="text-sm font-bold">{tip.title}</h3><p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{tip.body}</p></div></li>)}</ol></details>;
}

function StayPage() {
  const [selected, setSelected] = useState<TravelStyleId[]>([]);
  const [results, setResults] = useState<TravelStyleId[] | null>(null);
  useEffect(() => { writeStorage("stay-intro-seen", true); }, []);
  const label = (id: TravelStyleId) => plainLabel(TRAVEL_STYLES.find((item) => item.id === id)?.label ?? "");
  return <div className="px-5 pb-6 pt-7">
    <h1 className="text-display">오사카 숙소,<br />어디에 잡을까</h1>
    <p className="mt-3 text-body text-muted-foreground">동네를 잘못 고르면 매일 밤 전철을 타야 해요. 여행 스타일부터 골라 보세요.</p>
    {results === null ? <section className="rule-top mt-9">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-heading">이번 여행에서 제일 중요한 것</h2>
        <span className="shrink-0 text-xs font-semibold tabular-nums text-muted-foreground" aria-live="polite">{selected.length}/2</span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">두 개까지 고를 수 있어요. 먼저 고른 쪽을 우선해요.</p>
      <div className="mt-4 flex flex-wrap gap-2">{TRAVEL_STYLES.map((style) => { const order = selected.indexOf(style.id); return <Chip key={style.id} selected={order >= 0} order={order >= 0 ? order + 1 : undefined} disabled={selected.length === 2 && order < 0} onClick={() => setSelected((current) => toggleStayStyle(current, style.id))}>{plainLabel(style.label)}</Chip>; })}</div>
      <Button disabled={!selected.length} onClick={() => { setResults([...selected]); window.scrollTo({ top: 0 }); }} className="mt-7 h-12 w-full">{selected.length ? "이 조건으로 동네 보기" : "하나 이상 골라 주세요"}</Button>
      <Button asChild variant="link" className="mt-1 min-h-11 w-full text-muted-foreground"><Link to="/stay/areas">조건 없이 {AREAS.length}개 동네 전부 보기</Link></Button>
    </section> : <section className="rule-top mt-9">
      <p className="text-sm text-muted-foreground"><strong className="font-bold text-foreground">{results.map(label).join(" + ")}</strong> 기준이에요.</p>
      <div className="rows mt-2">{recommendStay(results).map(({ area, shared, reasons }) => area && <StayAreaCard key={area.id} area={area} shared={shared} reasons={reasons} />)}</div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="outline" onClick={() => setResults(null)} className="h-12">다시 고르기</Button>
        <Button asChild variant="outline" className="h-12"><Link to="/stay/areas">전체 동네</Link></Button>
      </div>
    </section>}
    <section className="rule-top mt-12">
      <h2 className="text-heading">예약 전에 읽어 두면 좋은 것</h2>
      <div className="mt-2 border-t border-border">
        <TipSection title="한국인 국룰 숙소 위치 5곳" tips={TOP5} />
        <TipSection title="두 동네 사이에 잡으면 좋은 위치" tips={BETWEEN_SPOTS} />
        <TipSection title="처음 가는 사람이 숙소로 하는 실수" tips={MISTAKES} />
        <details className="group border-b border-border"><summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 py-4 text-heading [&::-webkit-details-marker]:hidden">숙박세<ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" /></summary><div className="pb-6"><h3 className="text-sm font-bold">{LODGING_TAX.title}</h3><p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{LODGING_TAX.body}</p><p className="mt-3 text-sm leading-relaxed">{LODGING_TAX.example}</p></div></details>
      </div>
    </section>
  </div>;
}
