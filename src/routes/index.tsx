import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { isReturningVisitor } from "@/lib/stay";
import { writeStorage } from "@/lib/storage";
import { Compass, Heart, CalendarCheck, ArrowRight } from "lucide-react";
import hero from "@/assets/hero_tokyo_street.jpg";
import { cityList } from "@/data/cities";
import { CityCard } from "@/components/CityCard";
import { HomeScreenHint } from "@/components/HomeScreenHint";
import { CourseRow } from "@/components/CourseRow";
import { Phrasebook } from "@/components/Phrasebook";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "제이워크 — 공항에서 10분, 오사카 여행 준비" },
      { name: "description", content: "공항에서 10분만 읽으면 오사카의 큰 틀이 잡혀요." },
      { property: "og:title", content: "제이워크 — 공항에서 10분, 오사카 여행 준비" },
      { property: "og:description", content: "공항에서 10분만 읽으면 오사카의 큰 틀이 잡혀요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const steps = [
  { icon: Compass, title: "도시를 알아보고", desc: "권역과 숙소 동네를 한눈에" },
  { icon: Heart, title: "가고 싶은 곳에 하트", desc: "마음에 드는 곳만 골라 저장" },
  { icon: CalendarCheck, title: "일정 자동 완성", desc: "저장한 곳으로 동선 정리" },
];

function Index() {
  const navigate = useNavigate();
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    const returning = isReturningVisitor();
    writeStorage("stay-intro-seen", true);
    if (!returning) { void navigate({ to: "/stay", replace: true }); }
    else setChecked(true);
  }, [navigate]);
  if (!checked) return null;
  return (
    <div>
      <section className="relative mx-4 mt-4 overflow-hidden rounded-[2rem] shadow-soft">
        <img src={hero} alt="도쿄 거리 횡단보도를 건너는 사람들" width={1024} height={1280} className="h-[460px] w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 text-background">
          <h1 className="text-[26px] font-extrabold leading-snug">
            검색은 끝났어요.
            <br />
            공항에서 10분이면 여행 준비 끝.
          </h1>
          <p className="mt-2 text-sm opacity-90">계획 없이 떠나도, 걸음은 J처럼</p>
          <div className="mt-5 flex flex-col gap-2">
            <Link to="/briefing/$id" params={{ id: "osaka" }} className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-primary font-semibold text-primary-foreground">
              10분 공항 브리핑 시작하기 <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/destinations" className="flex h-12 items-center justify-center rounded-2xl bg-background/90 font-semibold text-foreground">
              도시 고르기
            </Link>
          </div>
        </div>
      </section>

      <HomeScreenHint />
      <section className="px-5 pt-10">
        <h2 className="text-xl font-bold">여행 준비, 세 단계</h2>
        <ol className="mt-4 space-y-3">
          {steps.map(({ icon: Icon, title, desc }, i) => (
            <li key={title} className="flex items-center gap-4 rounded-3xl border border-border/60 bg-card p-4 shadow-soft">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-primary">{i + 1}단계</p>
                <p className="font-bold">{title}</p>
                <p className="text-sm text-muted-foreground">{desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <CourseRow className="pt-10" />

      <section className="pt-10">
        <h2 className="px-5 text-xl font-bold">어디로 떠나요?</h2>
        <div className="mt-4 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none]">
          {cityList.map((c) => (
            <div key={c.id} className="w-56 shrink-0 snap-start">
              <CityCard city={c} />
            </div>
          ))}
        </div>
      </section>
      <Phrasebook />
    </div>
  );
}
