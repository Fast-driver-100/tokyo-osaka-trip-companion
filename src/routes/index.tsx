import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { isReturningVisitor } from "@/lib/stay";
import { writeStorage } from "@/lib/storage";
import { Compass, Heart, CalendarCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  { icon: Compass, title: "동네부터 봐요", desc: "어디서 자고 어디서 놀지 감을 잡아요" },
  { icon: Heart, title: "갈 곳에 하트를 눌러요", desc: "마음에 드는 곳만 저장해 두면 돼요" },
  { icon: CalendarCheck, title: "일정은 알아서 짜여요", desc: "저장한 곳을 동네끼리 묶어서 하루씩 나눠요" },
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
      <section>
        <img src={hero} alt="사람들이 건너는 일본 도심의 횡단보도" width={1024} height={1280} className="h-72 w-full object-cover" />
        <div className="px-5 pt-7">
          <p className="text-sm font-semibold text-primary">계획 없이 떠나도, 걸음은 J처럼</p>
          <h1 className="mt-2 text-[2.125rem] font-extrabold leading-[1.18] tracking-[-0.045em]">오사카 여행 준비,<br />공항에서 10분이면<br />끝나요</h1>
          <p className="mt-4 text-body text-muted-foreground">어느 동네가 어떤지, 뭘 먹고 어디서 사는지, 길에서 지킬 규칙까지. 탑승 전에 한 번 훑어보세요.</p>
          <div className="mt-6 grid gap-2">
            <Button asChild className="h-13 text-[0.9375rem]"><Link to="/briefing/$id" params={{ id: "osaka" }}>공항 브리핑 시작하기</Link></Button>
            <Button asChild variant="outline" className="h-12"><Link to="/destinations">다른 도시 보기</Link></Button>
          </div>
        </div>
      </section>

      <HomeScreenHint />
      <section className="rule-top mx-5 mt-12">
        <h2 className="text-heading">이렇게 쓰면 돼요</h2>
        <ol className="rows mt-2">
          {steps.map(({ icon: Icon, title, desc }, i) => (
            <li key={title} className="flex items-start gap-4 py-4">
              <span className="w-6 shrink-0 text-[1.375rem] font-extrabold leading-none tabular-nums text-primary">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="text-base font-bold tracking-[-0.02em]">{title}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{desc}</p>
              </div>
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-foreground/30" strokeWidth={1.6} aria-hidden="true" />
            </li>
          ))}
        </ol>
      </section>

      <CourseRow className="mt-12" />

      <section className="mt-12">
        <h2 className="rule-top mx-5 text-heading">도시별 가이드</h2>
        <div className="mt-4 flex snap-x gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none]">
          {cityList.map((c) => (
            <div key={c.id} className="w-48 shrink-0 snap-start">
              <CityCard city={c} />
            </div>
          ))}
        </div>
      </section>
      <Phrasebook />
    </div>
  );
}
