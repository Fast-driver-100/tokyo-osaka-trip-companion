import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronDown, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlaceCard } from "@/components/PlaceCard";
import { PlaceMapLink } from "@/components/PlaceMapLink";
import { useSaved } from "@/context/SavedContext";
import { CourseRow } from "@/components/CourseRow";
import { briefingRemainingMinutes, briefingTaxFree, foodNote, getCity, streetShoppingTips, OSAKA_AREA_ORDER, osakaBriefingAreas, placeById, osakaBriefingCore, osakaBriefingSteps } from "@/data/cities";
import type { Place } from "@/data/cities";
import { mapSearchUrl } from "@/lib/maps";
import { readStorage, writeStorage } from "@/lib/storage";
import { trackEvent } from "@/lib/track";
import { LINKS, OFFICIAL_LINKS } from "@/config/links";
import { ConfiguredLink } from "@/components/ConfiguredLink";

export const Route = createFileRoute("/briefing/$id")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.id === "osaka" ? "오사카" : "도쿄"} 공항 브리핑 — 제이워크` },
      { name: "description", content: "도시 한눈에부터 가고 싶은 곳까지, 여섯 단계로 준비하는 오사카 여행." },
      { property: "og:title", content: `${params.id === "osaka" ? "오사카" : "도쿄"} 공항 브리핑 — 제이워크` },
      { property: "og:description", content: "공항에서 살펴보는 동네, 이동, 먹거리와 여행 일정." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BriefingPage,
});

function OsakaDiagram() {
  return <figure className="mt-5">
    <svg viewBox="0 0 350 380" className="mx-auto w-full max-w-[350px] text-primary" role="img" aria-label="간사이공항에서 난카이 라피트로 난바에 연결돼요. 미도스지선은 우메다, 신사이바시, 난바, 텐노지 순서예요. 오사카성과 유니버설시티는 별도 이동해요.">
      <g fill="none" stroke="currentColor" strokeWidth="4">
        <path d="M136 100V330" />
        <path d="M56 44V255H136" strokeWidth="2" />
        <path d="M146 150H228M146 305H228" strokeDasharray="5 5" strokeWidth="2" />
      </g>
      <g className="fill-foreground" fontSize="14" fontWeight="600">
        <text x="20" y="24">간사이공항</text>
        <text x="20" y="67" fontSize="11" className="fill-muted-foreground">난카이 라피트</text>
        <text x="155" y="104">우메다</text><text x="155" y="186">신사이바시</text><text x="236" y="186" fontSize="12" className="fill-muted-foreground">· 오렌지 스트리트</text>
        <text x="155" y="260">난바</text><text x="155" y="334">텐노지</text>
        <text x="202" y="260" fontSize="12" className="fill-muted-foreground">· 도톤보리</text>
        <text x="217" y="334" fontSize="12" className="fill-muted-foreground">· 신세카이</text>
        <text x="239" y="154">오사카성</text><text x="239" y="308" fontSize="13">유니버설시티</text>
        <text x="170" y="139" fontSize="10" className="fill-muted-foreground">별도 이동</text>
        <text x="170" y="293" fontSize="10" className="fill-muted-foreground">별도 이동</text>
        <text x="151" y="62" className="fill-primary" fontSize="12">미도스지선</text>
        <text x="87" y="371" className="fill-muted-foreground" fontSize="11">중간 역은 생략했어요</text>
      </g>
      {[100, 181, 255, 330].map((y) => <circle key={y} cx="136" cy={y} r="7" className="fill-background" stroke="currentColor" strokeWidth="3" />)}
    </svg>
    <figcaption className="mt-4 text-sm leading-relaxed">미도스지선 하나면 오사카 핵심이 다 돼요. 오사카성과 유니버설시티만 따로 계획하면 돼요.</figcaption>
  </figure>;
}

function CoreStep({ step }: { step: number }) {
  const [expanded, setExpanded] = useState(false);
  const content = osakaBriefingCore[step];
  if (!content) return null;
  return <>
    <h1 className="text-display">{content.title}</h1>
    <ol className="mt-8 space-y-7">{content.points.map((point) => <li key={point} className="text-xl font-semibold leading-relaxed">{point}</li>)}</ol>
    {step === 2 && (LINKS.rapit || LINKS.esim) && <div className="mt-7 grid grid-cols-2 gap-3"><ConfiguredLink name="rapit" label="라피트 티켓 보기" affiliate className="h-auto flex-col py-3" /><ConfiguredLink name="esim" label="eSIM 보기" affiliate className="h-auto flex-col py-3" /></div>}
    <Button variant="ghost" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded} className="mt-6 w-full border-t border-border pt-4">{expanded ? "접기" : "더 보기"}<ChevronDown className={expanded ? "rotate-180" : ""} /></Button>
    {expanded && <div className="mt-4 space-y-4 text-sm leading-relaxed text-muted-foreground">
      {content.details.map((detail) => <p key={detail}>{detail}</p>)}
      {step === 3 && <div className="grid gap-2"><Button asChild variant="outline" className="h-auto w-full justify-start whitespace-normal py-3"><Link to="/shopping/must-know">쇼핑 전에 꼭 알아야 할 것</Link></Button><Button asChild variant="outline" className="h-auto w-full justify-start whitespace-normal py-3"><Link to="/shopping/list">🛍️ 쇼핑 리스트</Link></Button></div>}
      {step === 3 && <section className="surface p-4"><h2 className="font-bold text-foreground">{streetShoppingTips.title}</h2><ul className="mt-2 space-y-1.5">{streetShoppingTips.lines.map((line) => <li key={line}>· {line}</li>)}</ul><p className="mt-3 text-xs">{foodNote}</p></section>}
      {step === 3 && <section className="rounded-xl border border-primary/30 bg-accent/60 p-4"><h2 className="font-bold text-foreground">{briefingTaxFree.title}</h2><p className="mt-2">{briefingTaxFree.body}</p><Button asChild variant="outline" className="mt-3 h-auto w-full whitespace-normal py-3"><a href={OFFICIAL_LINKS.japanTaxFree} target="_blank" rel="noopener noreferrer">일본정부관광국 안내 보기</a></Button></section>}
      {step === 4 && <Button asChild variant="outline" className="h-auto w-full whitespace-normal py-3"><a href={mapSearchUrl("喫煙所 難波")} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("map_open", { area: "난바" })}>구글맵에서 근처 흡연소 찾기</a></Button>}
      {step === 4 && <Button asChild variant="outline" className="h-auto w-full whitespace-normal py-3"><Link to="/city/$id" params={{ id: "osaka" }} hash="smoking">동네별 흡연소 보기</Link></Button>}
    </div>}
  </>;
}

function AreaGroup({ area, places, defaultOpen }: { area: string; places: Place[]; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  if (!places.length) return null;
  return <section className="border-b border-border">
    <Button variant="ghost" aria-expanded={open} onClick={() => setOpen((value) => !value)} className="h-auto min-h-14 w-full justify-between rounded-none px-0 py-3 text-heading hover:bg-transparent hover:text-foreground"><span>{area} <span className="ml-1 text-sm font-bold tabular-nums text-muted-foreground">{places.length}</span></span><ChevronDown className={`text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} /></Button>
    {open && <div className="rows border-t border-border">{places.map((place) => <PlaceCard key={place.id} place={place} />)}</div>}
  </section>;
}

function BriefingPage() {
  const { id } = Route.useParams();
  const [step, setStep] = useState(0);
  const [resume, setResume] = useState<number | null>(null);
  const [initialized, setInitialized] = useState(false);
  const { saved } = useSaved();
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const city = getCity("osaka");
  const changeStep = (delta: number) => setStep((value) => Math.max(0, Math.min(5, value + delta)));
  useEffect(() => {
    if (id !== "osaka") return;
    const last = readStorage("briefing-step", 0, (value): value is number => typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 5);
    if (last > 0 && last < 5) setResume(last);
    setInitialized(true);
    trackEvent("briefing_start");
  }, [id]);
  useEffect(() => {
    if (id !== "osaka" || !initialized || resume !== null) return;
    writeStorage("briefing-step", step);
    trackEvent("briefing_step", { step: step + 1 });
  }, [id, initialized, resume, step]);
  useEffect(() => {
    if (id !== "osaka") return;
    const onKey = (event: KeyboardEvent) => {
      if (resume !== null || event.altKey || event.ctrlKey || event.metaKey || !window.matchMedia("(min-width: 768px)").matches) return;
      if (event.target instanceof Element && event.target.closest("input,select,textarea,button,a,[contenteditable]")) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); changeStep(event.key === "ArrowLeft" ? -1 : 1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [id, resume]);
  if (id !== "osaka") return <div className="px-5 pt-8"><Button asChild variant="ghost" size="icon"><Link to="/" aria-label="닫기"><X /></Link></Button><h1 className="mt-8 text-display">도쿄 브리핑은 준비 중이에요</h1><Button asChild className="mt-6 h-12 w-full"><Link to="/city/$id" params={{ id: "tokyo" }}>도시 페이지 보기</Link></Button></div>;
  if (!city) return null;
  return <div className="flex h-dvh flex-col">
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border px-4">
      <Button asChild size="icon" variant="ghost"><Link to="/" aria-label="닫기"><X /></Link></Button>
      <progress aria-label="브리핑 진행 상황" value={step + 1} max={6} className="briefing-progress h-1.5 min-w-0 flex-1" />
      <span className="shrink-0 text-xs text-muted-foreground">약 {briefingRemainingMinutes(step)}분 남음</span>
    </header>
    <div key={step} className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-5 [touch-action:pan-y]" onPointerDown={(event) => { pointer.current = { x: event.clientX, y: event.clientY }; }} onPointerUp={(event) => {
      const start = pointer.current;
      pointer.current = null;
      if (!start || (event.target instanceof Element && event.target.closest("button,a"))) return;
      const dx = event.clientX - start.x;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(event.clientY - start.y) * 1.5) changeStep(dx < 0 ? 1 : -1);
    }} onPointerCancel={() => { pointer.current = null; }}>
      <p className="mb-3 text-sm font-semibold text-primary">{step + 1} / 6 · {osakaBriefingSteps[step]}</p>
      {resume !== null && <aside className="mb-5 border-y border-border py-4"><p className="text-sm font-semibold">이어서 볼까요? ({resume + 1}/6단계)</p><div className="mt-3 flex gap-2"><Button onClick={() => { setStep(resume); setResume(null); }}>이어보기</Button><Button variant="outline" onClick={() => { setStep(0); setResume(null); }}>처음부터</Button></div></aside>}
      {step === 0 && <><h1 className="text-display">오사카는 이렇게 생겼어요</h1><OsakaDiagram /></>}
      {step === 1 && <><h1 className="text-display">동네마다 이런 곳이에요</h1><div className="mt-6 space-y-4">{osakaBriefingAreas.map((area) => <article key={area.area} className="card p-5">
        <h2 className="text-heading">{area.area}</h2><p className="mt-1 text-sm text-muted-foreground">{area.character}</p>
        <p className="mt-4 text-xs font-semibold text-primary">이런 날 가면 좋아요</p><p className="mt-1 text-sm">{area.goodDay}</p>
        <ul className="mt-3 text-sm">{area.placeIds.map((placeId) => { const place = placeById(placeId); return place ? <li key={placeId} className="flex items-center justify-between gap-3"><span>· {place.name}</span><PlaceMapLink place={place} className="shrink-0" /></li> : null; })}</ul>
        <p className="mt-3 text-xs text-muted-foreground">노선도 위치 · {area.position}</p>
        {area.editorNote.trim() && <aside className="mt-4 border-l-2 border-primary bg-primary/5 p-3"><p className="text-xs font-bold text-primary">제이워크 한마디</p><p className="mt-1 text-sm">{area.editorNote}</p></aside>}
      </article>)}</div></>}
      {step >= 2 && step <= 4 && <CoreStep key={step} step={step} />}
      {step === 5 && <><CourseRow className="-mx-5 mb-8" /><h1 className="text-display">가고 싶은 곳에 하트를 눌러보세요</h1><p className="mt-3 border-l-2 border-primary pl-3 text-xs leading-relaxed text-muted-foreground">{foodNote}</p><div className="mt-6 space-y-3">{OSAKA_AREA_ORDER.map((area, index) => <AreaGroup key={area} area={area} places={city.places.filter((place) => place.area === area)} defaultOpen={index === 0} />)}</div></>}
    </div>
    <footer className="shrink-0 border-t border-border bg-background px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
      <p className="mb-2 text-center text-[10px] text-muted-foreground">정보 기준: 2026년 11월 · 현지 사정에 따라 바뀔 수 있어요</p>
      {step === 2 && (LINKS.rapit || LINKS.esim) && <p className="mb-2 text-center text-[10px] text-muted-foreground">일부 링크는 제휴 링크이며 제이워크가 수수료를 받을 수 있어요. 가격은 달라지지 않아요.</p>}
      {step === 5 && <p aria-live="polite" className="mb-2 text-center text-sm font-semibold">{saved.length}곳 선택됨</p>}
      <div className="flex gap-3"><Button variant="outline" disabled={step === 0} onClick={() => changeStep(-1)} className="h-12"><ArrowLeft />이전</Button>
      {step === 5 ? saved.length ? <Button asChild className="h-12 flex-1"><Link to="/itinerary">일정 만들기</Link></Button> : <Button disabled className="h-12 flex-1">일정 만들기</Button> : <Button onClick={() => changeStep(1)} className="h-12 flex-1">다음</Button>}</div>
    </footer>
  </div>;
}
