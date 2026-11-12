import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, ChevronDown, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StayAreaCard } from "@/components/StayAreaCard";
import { BETWEEN_SPOTS, LODGING_TAX, MISTAKES, TOP5, TRAVEL_STYLES, type StayTip, type TravelStyleId } from "@/data/osakaStay";
import { recommendStay, toggleStayStyle } from "@/lib/stay";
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
  return <details className="group border-b border-border py-5"><summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-base font-bold [&::-webkit-details-marker]:hidden">{title}<ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" /></summary><ol className="mt-4 space-y-5">{tips.map((tip, i) => <li key={tip.title}><h3 className="text-sm font-semibold">{i + 1}. {tip.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{tip.body}</p></li>)}</ol></details>;
}

function StayPage() {
  const [selected, setSelected] = useState<TravelStyleId[]>([]);
  const [results, setResults] = useState<TravelStyleId[] | null>(null);
  useEffect(() => { writeStorage("stay-intro-seen", true); }, []);
  return <div className="px-5 pb-6 pt-6">
    <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-primary"><MapPin className="h-4 w-4" />오사카</p>
    <h1 className="text-2xl font-bold leading-snug">숙소는 어디로<br />잡아야 할까?</h1>
    {results === null ? <>
      <h2 className="mt-8 text-xl font-bold">어떤 여행이에요?</h2>
      <div className="mt-4 flex flex-wrap gap-2">{TRAVEL_STYLES.map((style) => <Button key={style.id} variant={selected.includes(style.id) ? "default" : "outline"} aria-pressed={selected.includes(style.id)} disabled={selected.length === 2 && !selected.includes(style.id)} onClick={() => setSelected((current) => toggleStayStyle(current, style.id))} className="min-h-11 h-auto whitespace-normal rounded-2xl px-3 py-3 text-left">{style.label}</Button>)}</div>
      <Button disabled={!selected.length} onClick={() => { setResults([...selected]); window.scrollTo({ top: 0 }); }} className="mt-6 h-12 w-full rounded-2xl">내 숙소 위치 추천받기<ArrowRight /></Button>
      <Button asChild variant="link" className="mt-2 min-h-11 w-full"><Link to="/stay/areas">그냥 전체 동네 볼게요</Link></Button>
    </> : <section className="mt-7">
      <div className="flex flex-wrap gap-2">{results.map((style) => <span key={style} className="rounded-lg bg-primary/10 px-3 py-2 text-sm text-primary">{TRAVEL_STYLES.find((item) => item.id === style)?.label}</span>)}</div>
      <div className="mt-5 space-y-4">{recommendStay(results).map(({ area, shared, reasons }) => area && <StayAreaCard key={area.id} area={area} shared={shared} reasons={reasons} />)}</div>
      <Button variant="outline" onClick={() => setResults(null)} className="mt-5 h-12 w-full rounded-2xl">여행 스타일 다시 고르기</Button>
      <Button asChild variant="link" className="mt-1 min-h-11 w-full"><Link to="/stay/areas">전체 동네 보기</Link></Button>
    </section>}
    <div className="mt-6">
      <TipSection title="한국인 국룰 숙소 위치 TOP 5" tips={TOP5} />
      <TipSection title="두 동네 사이에 잡으면 좋은 위치" tips={BETWEEN_SPOTS} />
      <TipSection title="첫 오사카 여행자가 숙소 때문에 하는 실수" tips={MISTAKES} />
      <details className="group border-b border-border py-5"><summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-bold [&::-webkit-details-marker]:hidden">숙박세 미리 알기<ChevronDown className="h-4 w-4 group-open:rotate-180" /></summary><h3 className="mt-4 text-sm font-semibold">{LODGING_TAX.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{LODGING_TAX.body}</p><p className="mt-3 text-sm leading-relaxed">{LODGING_TAX.example}</p></details>
    </div>
  </div>;
}