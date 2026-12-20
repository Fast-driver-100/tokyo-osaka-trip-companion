import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMemo, useState, type ReactNode } from "react";
import { Plane, MapPin, Info, ExternalLink, TrainFront, Banknote, Store, HandHeart, Trash2, Receipt } from "lucide-react";
import { areaOrder, foodNote, getCity, TOKYO_STAY_STYLES, streetShoppingTips, type Category, type Place } from "@/data/cities";
import { AREAS, TRAVEL_STYLES, type TravelStyleId } from "@/data/osakaStay";
import { mapSearchUrl } from "@/lib/maps";
import { plainLabel, recommendStay, toggleStayStyle } from "@/lib/stay";
import { StayAreaCard } from "@/components/StayAreaCard";
import { Chip } from "@/components/Chip";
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

const jaName: Record<string, string> = { osaka: "大阪", tokyo: "東京" };

/** Section opener used down the whole page: heavy rule, heading, optional count. */
function SectionHead({ title, count, children }: { title: string; count?: number; children?: ReactNode }) {
  return <div className="rule-top">
    <h2 className="text-title">{title}{count !== undefined && <span className="ml-2 text-base font-bold tabular-nums text-muted-foreground">{count}</span>}</h2>
    {children && <div className="mt-1 text-sm text-muted-foreground">{children}</div>}
  </div>;
}

/** A note set off by a sage bar, for official rules and caveats. */
function Note({ title, children }: { title?: string; children: ReactNode }) {
  return <div className="border-l-2 border-primary pl-3.5">{title && <p className="text-sm font-bold">{title}</p>}<div className={`text-sm leading-relaxed text-muted-foreground ${title ? "mt-1" : ""}`}>{children}</div></div>;
}

function OutLink({ href, children, onClick }: { href: string; children: ReactNode; onClick?: () => void }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick} className="flex min-h-12 items-center justify-between gap-3 py-3 text-sm font-semibold"><span>{children}</span><ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" /></a>;
}

/** Splits the food list into restaurants, bars and cafes. Lists without bars or cafes stay as one unlabelled group. */
function groupByVenue(places: Place[]): { label: string; places: Place[]; note?: string }[] {
  if (!places.some((place) => place.venue)) return [{ label: "", places }];
  return [
    { label: "식당·간식", places: places.filter((place) => !place.venue) },
    { label: "술집", places: places.filter((place) => place.venue === "bar"), note: "이자카야는 앉으면 나오는 기본 안주(오토시) 값을 받는 곳이 많아요." },
    { label: "카페", places: places.filter((place) => place.venue === "cafe") },
  ].filter((group) => group.places.length);
}

/** Osaka stay picker backed by osakaStay.ts — the same data and rules as /stay. */
function OsakaStaySection() {
  const [selected, setSelected] = useState<TravelStyleId[]>([]);
  return (
    <section id="stay" className="scroll-mt-32">
      <SectionHead title="숙소 동네">두 개까지 고르면 맞는 동네를 보여 줘요. 먼저 고른 쪽을 우선해요.</SectionHead>
      <div className="mt-4 flex flex-wrap gap-2">
        {TRAVEL_STYLES.map((style) => {
          const order = selected.indexOf(style.id);
          return (
            <Chip
              key={style.id}
              selected={order >= 0}
              order={order >= 0 ? order + 1 : undefined}
              disabled={selected.length === 2 && order < 0}
              onClick={() => setSelected((current) => toggleStayStyle(current, style.id))}
            >
              {plainLabel(style.label)}
            </Chip>
          );
        })}
      </div>
      {selected.length > 0 && <div className="rows mt-3 border-t border-border">
        {recommendStay(selected).map(({ area, shared, reasons }) => area && <StayAreaCard key={area.id} area={area} shared={shared} reasons={reasons} />)}
      </div>}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button asChild variant="outline" className="h-11"><Link to="/stay">숙소 고르는 법</Link></Button>
        <Button asChild variant="outline" className="h-11"><Link to="/stay/areas">동네 {AREAS.length}곳 전부</Link></Button>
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
      <CityVisual id={city.id} className="h-56 w-full" />
      <header className="px-5 pt-6">
        <div className="flex items-end gap-3">
          <h1 className="text-[2.75rem] font-extrabold leading-none tracking-[-0.055em]">{city.name}</h1>
          <span className="pb-1 text-lg font-bold tracking-[0.06em] text-muted-foreground" lang="ja">{jaName[city.id]}</span>
        </div>
        <p className="mt-3 text-body text-foreground/80">{city.tagline}</p>
        <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground"><Plane className="h-3.5 w-3.5" />{city.flightTime}</p>
        {id === "tokyo" && <div className="mt-4"><Note>도쿄는 기본 정보만 있어요. 브리핑, 맛집, 흡연소 정보는 오사카에만 있어요.</Note></div>}
        <div className="mt-5">
          {city.id === "osaka"
            ? <Button asChild className="h-12 w-full"><Link to="/briefing/$id" params={{ id: city.id }}>10분 공항 브리핑 보기</Link></Button>
            : <Button disabled className="h-12 w-full">브리핑은 아직 없어요</Button>}
        </div>
      </header>

      <nav aria-label="섹션 바로가기" className="sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-20 mt-6 border-y border-foreground/10 bg-background/95 backdrop-blur-xl">
        <div className="flex overflow-x-auto px-3 [scrollbar-width:none]">
          {sections.filter((s) => id !== "tokyo" || s.id !== "smoking").map((s) => (
            <button key={s.id} type="button" onClick={() => go(s.id)} className="min-h-11 shrink-0 px-2.5 text-sm font-semibold text-foreground/70 transition-colors hover:text-foreground">
              {s.label}
            </button>
          ))}
        </div>
      </nav>

      <div className="space-y-14 px-5 pt-8">
        {city.id === "osaka" ? <OsakaStaySection /> : city.stayAreas && <section id="stay" className="scroll-mt-32">
          <SectionHead title="숙소 동네">여행 스타일을 고르면 맞는 동네가 나와요. 여러 개 골라도 돼요.</SectionHead>
          <div className="mt-4 flex flex-wrap gap-2">
            {TOKYO_STAY_STYLES.map((st) => {
              const on = styles.includes(st);
              return (
                <Chip key={st} selected={on} onClick={() => setStyles((p) => (on ? p.filter((x) => x !== st) : [...p, st]))}>
                  {st}
                </Chip>
              );
            })}
          </div>
          {styles.length > 0 && recs.length === 0 && <p className="mt-4 text-sm text-muted-foreground">고른 조건에 맞는 동네가 없어요. 하나를 빼 보세요.</p>}
          {recs.length > 0 && <div className="rows mt-3 border-t border-border">
            {recs.map((r) => (
              <article key={r.area} className="py-5">
                <h3 className="text-[1.375rem] font-extrabold tracking-[-0.04em]">{r.area}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{r.vibe}</p>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {r.pros.map((p) => <li key={p} className="flex gap-2"><span className="font-bold text-primary">+</span>{p}</li>)}
                  {r.cons.map((c) => <li key={c} className="flex gap-2 text-muted-foreground"><span className="font-bold text-destructive">−</span>{c}</li>)}
                </ul>
                {(LINKS.agoda || LINKS.myrealtrip) && <div className="mt-4 grid grid-cols-2 gap-2">
                  <ConfiguredLink name="agoda" label="아고다에서 보기" className="h-auto py-2.5 text-xs" />
                  <ConfiguredLink name="myrealtrip" label="마이리얼트립에서 보기" className="h-auto py-2.5 text-xs" />
                </div>}
              </article>
            ))}
          </div>}
        </section>}

        {([
          ["sight", "가볼 곳", ["sight", "experience", "night"]],
          ["food", "먹을 곳", ["food"]],
          ["shop", "쇼핑", ["shop"]],
        ] as const).map(([sid, title, cats]) => {
          const list = byCat([...cats]);
          return (
            <section key={sid} id={sid} className="scroll-mt-32">
              <SectionHead title={title} count={list.length}>하트를 누르면 저장되고, 저장한 곳으로 일정이 짜여요.</SectionHead>
              {sid === "food" && city.id === "osaka" && <div className="mt-4"><Note>{foodNote}</Note></div>}
              {groupByVenue(list).map(({ label, places, note }) => <div key={label}>
                {label && <h3 className="mt-8 border-b border-foreground pb-1.5 text-sm font-bold">{label}<span className="ml-1.5 tabular-nums text-muted-foreground">{places.length}</span></h3>}
                {note && <p className="mt-3 text-sm text-muted-foreground">{note}</p>}
                <div className="rows mt-2">{places.map((p) => <PlaceCard key={p.id} place={p} />)}</div>
              </div>)}
              {sid === "shop" && city.id === "osaka" && <div className="mt-6 space-y-6">
                <Note title={streetShoppingTips.title}><ul className="space-y-1">{streetShoppingTips.lines.map((line) => <li key={line}>{line}</li>)}</ul><p className="mt-2 text-xs">{foodNote}</p></Note>
                {city.goodToKnow.filter((g) => g.key === "taxfree").map((g) => <div key={g.key}><Note title={g.title}>{g.body}</Note><div className="mt-2 border-y border-border"><OutLink href={OFFICIAL_LINKS.japanTaxFree}>일본정부관광국 면세 안내</OutLink></div></div>)}
              </div>}
            </section>
          );
        })}

        <section id="know" className="scroll-mt-32">
          <SectionHead title="알아두기" />
          <div className="rows mt-1">
            {city.goodToKnow.filter((g) => id !== "tokyo" || g.key !== "taxfree").map((g) => {
              const Icon = knowIcons[g.key] ?? Info;
              return (
                <div key={g.key} className="flex gap-3.5 py-4">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" strokeWidth={1.75} aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-bold tracking-[-0.02em]">{g.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{g.body}</p>
                    {g.key === "taxfree" && <div className="mt-2 border-y border-border"><OutLink href={OFFICIAL_LINKS.japanTaxFree}>일본정부관광국 면세 안내</OutLink></div>}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {id === "tokyo" ? <Note>도쿄의 흡연·면세 규정은 아직 정리하지 못했어요. 가기 전에 공식 안내를 확인해 주세요.</Note> : <section id="smoking" className="scroll-mt-32">
          <SectionHead title="흡연">오사카는 시내 전체가 길거리 흡연 금지예요. 지정 흡연소를 쓰세요.</SectionHead>
          <ol className="mt-4 space-y-3 text-sm leading-relaxed">
            {city.smokingTips.map((t, i) => <li key={t} className="flex gap-3"><span className="w-4 shrink-0 font-extrabold tabular-nums text-primary">{i + 1}</span><span>{t}</span></li>)}
            {!spots && <li className="flex gap-3 text-muted-foreground"><span className="w-4 shrink-0" />과태료는 지역(구)마다 다르고, 적발 시 현장에서 부과될 수 있어요.</li>}
          </ol>
          {spots ? <>
            <h3 className="mt-10 text-heading">동네별 흡연소</h3>
            <p className="mt-1 text-sm text-muted-foreground">24시간 여는 곳도 있고 저녁 8시에 닫는 곳도 있어요. 가기 전에 시간을 먼저 보세요.</p>
            <div className="mt-4 space-y-7">
              {areaOrder(city.id).map((area) => {
                const list = spots.filter((spot) => spot.area === area);
                if (!list.length) return null;
                return <section key={area}>
                  <h4 className="border-b border-foreground pb-1.5 text-sm font-bold">{area}</h4>
                  <ul className="rows">
                    {list.map((spot) => <li key={spot.name} className="flex items-start gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold leading-snug">{spot.name}</p>
                        <p className="mt-1 flex gap-2 text-xs text-muted-foreground"><span>{spot.setting}</span><span className="text-foreground/25" aria-hidden="true">|</span><span>{spot.hours}</span></p>
                      </div>
                      <Button asChild variant="ghost" size="sm" className="-mr-2 h-10 shrink-0 text-primary"><a href={mapSearchUrl(spot.mapQuery)} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("map_open", { area })}><MapPin />지도</a></Button>
                    </li>)}
                  </ul>
                </section>;
              })}
            </div>
            <div className="mt-6 border-y border-border">
              <OutLink href="https://www.city.osaka.lg.jp/kankyo/page/0000607135.html">오사카시 흡연 가능 장소 지도</OutLink>
            </div>
            <div className="mt-8"><Note title="담배 반입 (일본 세관 기준)">궐련은 200개비, 가열식 담배는 10갑까지 면세예요. 20세 미만은 면세가 안 돼요. 니코틴이 든 액상 전자담배는 일본에서 의약품으로 취급돼 반입이 제한돼요. 출국 전에 일본 세관 안내를 꼭 확인하세요.</Note></div>
            <div className="rows mt-3 border-y border-border">
              <OutLink href="https://www.customs.go.jp/kaigairyoko/menzei.htm">일본 세관 면세 안내</OutLink>
              <OutLink href={OFFICIAL_LINKS.osakaStreetSmoking}>오사카시 길거리 흡연 안내</OutLink>
              <OutLink href={OFFICIAL_LINKS.osakaIndoorSmoking}>오사카부 실내 금연 안내</OutLink>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">2026년 12월 21일 확인. 오사카시 공식 목록(2026년 12월 1일 갱신) 기준이에요.</p>
          </> : <>
            <div className="mt-4"><Note>일본은 2020년부터 실내 금연이 원칙이에요. 가게 입구에 '喫煙可' 표시가 있는지 확인하세요.</Note></div>
            <div className="rows mt-4 border-y border-border">
              {city.areas.map((a) => (
                <OutLink key={a} href={mapSearchUrl(`喫煙所 ${a}`)} onClick={() => trackEvent("map_open", { area: a })}>{a} 근처 흡연소 찾기</OutLink>
              ))}
            </div>
          </>}
        </section>}

        <footer className="space-y-1 border-t border-border pb-6 pt-5">
          <p className="text-xs text-muted-foreground">2026년 11월 기준이에요. 현지 사정에 따라 바뀔 수 있어요.</p>
        </footer>
      </div>
    </div>
  );
}
