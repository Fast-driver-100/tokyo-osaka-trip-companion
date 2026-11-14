import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plane, ArrowRight, Check, X, MapPin, Info, Cigarette, TrainFront, Banknote, Store, HandHeart, Trash2, Receipt } from "lucide-react";
import { areaOrder, foodNote, getCity, TOKYO_STAY_STYLES, streetShoppingTips, type Category } from "@/data/cities";
import { TRAVEL_STYLES, type TravelStyleId } from "@/data/osakaStay";
import { mapSearchUrl } from "@/lib/maps";
import { recommendStay, toggleStayStyle } from "@/lib/stay";
import { StayAreaCard } from "@/components/StayAreaCard";
import { useEffect } from "react";
import { CityVisual } from "@/components/CityCard";
import { PlaceCard } from "@/components/PlaceCard";
import { Button } from "@/components/ui/button";
import { ConfiguredLink } from "@/components/ConfiguredLink";
import { LINKS, OFFICIAL_LINKS } from "@/config/links";
import { trackEvent } from "@/lib/track";

export const Route = createFileRoute("/city/$id")({
  loader: ({ params }) => {
    const city = getCity(params.id);
    if (!city) throw notFound();
    return { name: city.name, tagline: city.tagline };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.name} 여행 준비 — 제이워크` : "도시 — 제이워크" },
      { name: "description", content: loaderData?.tagline ?? "도시 정보" },
      { property: "og:title", content: loaderData ? `${loaderData.name} — 제이워크` : "제이워크" },
      { property: "og:description", content: loaderData?.tagline ?? "도시 정보" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CityPage,
});

const sections = [
  { id: "stay", label: "숙소" },
  { id: "sight", label: "가볼 곳" },
  { id: "food", label: "먹을 곳" },
  { id: "shop", label: "쇼핑" },
  { id: "know", label: "알아두기" },
  { id: "smoking", label: "흡연" },
];

const knowIcons: Record<string, typeof Info> = { transit: TrainFront, cash: Banknote, conv: Store, manner: HandHeart, trash: Trash2, taxfree: Receipt };

/** Osaka stay picker backed by osakaStay.ts — the same data and rules as /stay. */
function OsakaStaySection() {
  const [selected, setSelected] = useState<TravelStyleId[]>([]);
  return (
    <section id="stay" className="scroll-mt-32">
      <h2 className="text-xl font-bold">숙소는 어디가 좋을까요?</h2>
      <p className="mt-1 text-sm text-muted-foreground">여행 스타일을 최대 2개까지 골라보세요.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {TRAVEL_STYLES.map((style) => {
          const on = selected.includes(style.id);
          return (
            <button
              key={style.id}
              aria-pressed={on}
              disabled={selected.length === 2 && !on}
              onClick={() => setSelected((current) => toggleStayStyle(current, style.id))}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition disabled:opacity-40 ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}
            >
              {style.label}
            </button>
          );
        })}
      </div>
      <div className="mt-4 space-y-3">
        {selected.length === 0
          ? <p className="rounded-3xl bg-muted p-5 text-center text-sm text-muted-foreground">스타일을 고르면 맞는 동네를 추천해 드려요.</p>
          : recommendStay(selected).map(({ area, shared, reasons }) => area && <StayAreaCard key={area.id} area={area} shared={shared} reasons={reasons} />)}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button asChild variant="outline" className="h-11 rounded-2xl"><Link to="/stay">숙소 위치 가이드<ArrowRight /></Link></Button>
        <Button asChild variant="outline" className="h-11 rounded-2xl"><Link to="/stay/areas">전체 동네 보기<ArrowRight /></Link></Button>
      </div>
    </section>
  );
}

function CityPage() {
  const { id } = Route.useParams();
  const city = getCity(id);
  const [styles, setStyles] = useState<string[]>([]);

  const recs = useMemo(() => {
    if (!city || !styles.length) return [];
    return (city.stayAreas ?? [])
      .map((s) => ({ s, n: s.keywords.filter((k) => styles.includes(k)).length }))
      .filter((x) => x.n > 0)
      .sort((a, b) => b.n - a.n)
      .slice(0, 2)
      .map((x) => x.s);
  }, [styles, city]);

  useEffect(() => {
    if (window.location.hash !== "#smoking") return;
    const timer = window.setTimeout(() => document.getElementById("smoking")?.scrollIntoView({ block: "start" }), 50);
    return () => window.clearTimeout(timer);
  }, [id]);

  if (!city) return null;
  const spots = city.smokingSpots;

  const byCat = (cats: Category[]) => city.places.filter((p) => cats.includes(p.category));
  const go = (sid: string) => document.getElementById(sid)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div>
      <div className="relative">
        <CityVisual id={city.id} className="h-64 w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 text-background">
          <div className="flex items-center gap-2"><h1 className="text-3xl font-extrabold">{city.name}</h1>{id === "tokyo" && <span className="rounded-full bg-secondary px-2 py-1 text-xs text-secondary-foreground">기본 정보</span>}</div>
          <p className="mt-1 text-sm opacity-90">{city.tagline}</p>
          <p className="mt-2 flex items-center gap-1.5 text-xs opacity-90">
            <Plane className="h-3.5 w-3.5" /> {city.flightTime}
          </p>
        </div>
      </div>
      {id === "tokyo" && <p className="mx-5 mt-4 rounded-2xl bg-muted p-4 text-sm">도쿄는 기본 정보만 제공해요. 오사카처럼 자세한 정보는 준비 중이에요.</p>}
      <div className="px-5 pt-4">
        {city.id === "osaka" ? <Button asChild className="h-12 w-full rounded-2xl">
        <Link to="/briefing/$id" params={{ id: city.id }}>
          브리핑으로 보기 <ArrowRight className="h-4 w-4" />
        </Link>
        </Button> : <Button disabled className="h-12 w-full rounded-2xl">브리핑 준비 중</Button>}
      </div>

      <div className="sticky top-14 z-20 mt-4 border-b border-border/60 bg-background/95 backdrop-blur">
        <div className="flex gap-2 overflow-x-auto px-5 py-3 [scrollbar-width:none]">
          {sections.filter((s) => id !== "tokyo" || s.id !== "smoking").map((s) => (
            <button key={s.id} onClick={() => go(s.id)} className="shrink-0 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium">
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-12 px-5 pt-6">
        {city.id === "osaka" ? <OsakaStaySection /> : city.stayAreas && <section id="stay" className="scroll-mt-32">
          <h2 className="text-xl font-bold">숙소는 어디가 좋을까요?</h2>
          <p className="mt-1 text-sm text-muted-foreground">여행 스타일을 골라보세요. 여러 개 선택할 수 있어요.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {TOKYO_STAY_STYLES.map((st) => {
              const on = styles.includes(st);
              return (
                <button
                  key={st}
                  onClick={() => setStyles((p) => (on ? p.filter((x) => x !== st) : [...p, st]))}
                  className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}
                >
                  {st}
                </button>
              );
            })}
          </div>
          <div className="mt-4 space-y-3">
            {styles.length === 0 && <p className="rounded-3xl bg-muted p-5 text-center text-sm text-muted-foreground">스타일을 고르면 맞는 동네를 추천해 드려요.</p>}
            {styles.length > 0 && recs.length === 0 && <p className="rounded-3xl bg-muted p-5 text-center text-sm text-muted-foreground">맞는 동네가 없어요. 다른 스타일도 골라보세요.</p>}
            {recs.map((r) => (
              <div key={r.area} className="rounded-3xl border border-border/60 bg-card p-5 shadow-soft">
                <p className="flex items-center gap-1.5 text-lg font-bold"><MapPin className="h-4 w-4 text-primary" />{r.area}</p>
                <p className="mt-1 text-sm text-muted-foreground">{r.vibe}</p>
                <ul className="mt-3 space-y-1 text-sm">
                  {r.pros.map((p) => <li key={p} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{p}</li>)}
                  {r.cons.map((c) => <li key={c} className="flex gap-2 text-muted-foreground"><X className="mt-0.5 h-4 w-4 shrink-0" />{c}</li>)}
                </ul>
                {(LINKS.agoda || LINKS.myrealtrip) && <div className="mt-4 grid grid-cols-2 gap-2">
                  <ConfiguredLink name="agoda" label="아고다에서 보기" affiliate className="h-auto flex-col rounded-2xl py-2 text-xs" />
                  <ConfiguredLink name="myrealtrip" label="마이리얼트립에서 보기" affiliate className="h-auto flex-col rounded-2xl py-2 text-xs" />
                </div>}
              </div>
            ))}
          </div>
        </section>}

        {([
          ["sight", "가볼 곳", ["sight", "experience", "night"]],
          ["food", "먹을 곳", ["food"]],
          ["shop", "쇼핑", ["shop"]],
        ] as const).map(([sid, title, cats]) => (
          <section key={sid} id={sid} className="scroll-mt-32">
            <h2 className="text-xl font-bold">{title}</h2>
            {sid === "food" && city.id === "osaka" && <p className="mt-3 rounded-2xl bg-muted p-3 text-xs text-muted-foreground">{foodNote}</p>}
            <div className="mt-4 space-y-3">
              {byCat([...cats]).map((p) => <PlaceCard key={p.id} place={p} />)}
            </div>
            {sid === "shop" && city.id === "osaka" && <div className="mt-4 space-y-3">
              <div className="rounded-3xl border border-border/60 bg-card p-4 shadow-soft"><p className="font-bold">{streetShoppingTips.title}</p><ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">{streetShoppingTips.lines.map((line) => <li key={line}>· {line}</li>)}</ul><p className="mt-3 text-xs text-muted-foreground">{foodNote}</p></div>
              {city.goodToKnow.filter((g) => g.key === "taxfree").map((g) => <div key={g.key} className="rounded-3xl border border-primary/40 bg-primary/5 p-4 shadow-soft"><p className="font-bold">{g.title}</p><p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{g.body}</p><Button asChild variant="outline" className="mt-3 h-auto w-full whitespace-normal py-3"><a href={OFFICIAL_LINKS.japanTaxFree} target="_blank" rel="noopener noreferrer">일본정부관광국 안내 보기</a></Button></div>)}
            </div>}
          </section>
        ))}

        <section id="know" className="scroll-mt-32">
          <h2 className="text-xl font-bold">알아두기</h2>
          <div className="mt-4 space-y-3">
            {city.goodToKnow.filter((g) => id !== "tokyo" || g.key !== "taxfree").map((g) => {
              const Icon = knowIcons[g.key] ?? Info;
              return (
                <div key={g.key} className={`rounded-3xl border p-4 shadow-soft ${g.key === "taxfree" ? "border-primary/40 bg-primary/5" : "border-border/60 bg-card"}`}>
                  <p className="flex items-center gap-2 font-bold"><Icon className="h-4 w-4 text-primary" />{g.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{g.body}</p>
                  {g.key === "taxfree" && <Button asChild variant="outline" className="mt-3 h-auto w-full whitespace-normal py-3"><a href={OFFICIAL_LINKS.japanTaxFree} target="_blank" rel="noopener noreferrer">일본정부관광국 안내 보기</a></Button>}
                </div>
              );
            })}
          </div>
        </section>

        {id === "tokyo" ? <aside className="rounded-2xl border border-border bg-card p-4 text-sm">흡연·면세 규정은 확인 중이에요. 방문 전 공식 안내를 확인하세요.</aside> : <section id="smoking" className="scroll-mt-32">
          <h2 className="flex items-center gap-2 text-xl font-bold"><Cigarette className="h-5 w-5" />흡연</h2>
          <ul className="mt-4 space-y-2 rounded-3xl border border-border/60 bg-card p-5 text-sm shadow-soft">
            {city.smokingTips.map((t) => <li key={t} className="flex gap-2"><span className="text-primary">•</span>{t}</li>)}
            {!spots && <li className="flex gap-2 text-muted-foreground"><span className="text-primary">•</span>과태료는 지역(구)마다 다르고, 적발 시 현장에서 부과될 수 있어요.</li>}
          </ul>
          {spots ? <>
            <div className="mt-6 space-y-6">
              {areaOrder(city.id).map((area) => {
                const list = spots.filter((spot) => spot.area === area);
                return <section key={area}>
                  <h3 className="mb-2 text-sm font-semibold text-muted-foreground">{area}</h3>
                  <div className="space-y-2">
                    {list.map((spot) => <div key={spot.name} className="rounded-2xl border border-border bg-card p-4">
                      <p className="font-semibold">{spot.name}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{spot.setting} · {spot.hours}</p>
                      <Button asChild variant="outline" size="sm" className="mt-3"><a href={mapSearchUrl(spot.mapQuery)} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("map_open", { area })}><MapPin />구글맵 열기</a></Button>
                    </div>)}
                    {area === "신세카이·텐노지" && <Button asChild variant="outline" className="h-auto w-full whitespace-normal py-3"><a href={mapSearchUrl("喫煙所 新世界")} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("map_open", { area: "신세카이" })}>구글맵에서 신세카이 근처 흡연소 찾기</a></Button>}
                  </div>
                </section>;
              })}
            </div>
            <p className="mt-4 text-sm text-muted-foreground">운영 시간은 바뀔 수 있어요. 시 지정 흡연소는 대부분 저녁에 문을 닫아요.</p>
            <Button asChild variant="outline" className="mt-3 h-auto w-full whitespace-normal py-3"><a href="https://www.city.osaka.lg.jp/kankyo/page/0000607135.html" target="_blank" rel="noopener noreferrer">오사카시 흡연 가능 장소 지도 보기</a></Button>
            <div className="mt-6 rounded-3xl border border-primary/40 bg-primary/5 p-5 text-sm">
              <p className="font-bold">담배 반입 (일본 세관 기준)</p>
              <p className="mt-2 leading-relaxed text-muted-foreground">궐련은 200개비, 가열식 담배는 10갑까지 면세예요. 20세 미만은 면세가 안 돼요. 니코틴이 든 액상 전자담배는 일본에서 의약품으로 취급돼 반입이 제한돼요. 출국 전에 일본 세관 안내를 꼭 확인하세요.</p>
              <Button asChild variant="outline" className="mt-3 w-full"><a href="https://www.customs.go.jp/kaigairyoko/menzei.htm" target="_blank" rel="noopener noreferrer">일본 세관 안내 보기</a></Button>
            </div>
            <div className="mt-3 flex flex-col gap-2"><Button asChild variant="outline" className="h-auto whitespace-normal py-3"><a href={OFFICIAL_LINKS.osakaStreetSmoking} target="_blank" rel="noopener noreferrer">오사카시 길거리 흡연 안내</a></Button><Button asChild variant="outline" className="h-auto whitespace-normal py-3"><a href={OFFICIAL_LINKS.osakaIndoorSmoking} target="_blank" rel="noopener noreferrer">오사카부 실내 금연 안내</a></Button></div>
            <p className="mt-4 text-xs text-muted-foreground">확인일 2026.11.11 · 오사카시 공식 목록(2026.11.1 갱신) 기준</p>
          </> : <>
            <p className="mt-3 rounded-2xl bg-muted p-4 text-sm">💡 일본은 2020년부터 실내 금연이 원칙이에요. 가게 입구에 '喫煙可' 표시가 있는지 확인하세요.</p>
            <div className="mt-4 space-y-2">
              {city.areas.map((a) => (
                <a key={a} href={mapSearchUrl(`喫煙所 ${a}`)} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("map_open", { area: a })}
                  className="flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 text-sm">
                  <span><b>{a}</b> · 구글맵에서 근처 흡연소 찾기</span>
                  <ArrowRight className="h-4 w-4 text-primary" />
                </a>
              ))}
            </div>
          </>}
        </section>}

        <footer className="space-y-1 border-t border-border pb-6 pt-6 text-center">
          <p className="text-xs text-muted-foreground">정보 기준: 2026년 11월 · 현지 사정에 따라 바뀔 수 있어요</p>
          {recs.length > 0 && (LINKS.agoda || LINKS.myrealtrip) && <p className="text-[11px] text-muted-foreground/80">일부 링크는 제휴 링크이며 제이워크가 수수료를 받을 수 있어요. 가격은 달라지지 않아요.</p>}
        </footer>
      </div>
    </div>
  );
}
