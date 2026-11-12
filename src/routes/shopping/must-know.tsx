import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SourceBadge, SourcedNote } from "@/components/SourceBadge";
import { MUST_KNOW } from "@/data/osakaShopping";

export const Route = createFileRoute("/shopping/must-know")({
  head: () => ({ meta: [
    { title: "쇼핑 전에 꼭 알아야 할 것 — 제이워크" },
    { name: "description", content: "일본 면세 환급, 한국 반입 금지 품목, 입국 면세 한도, 기내 반입 주의사항." },
    { property: "og:title", content: "쇼핑 전에 꼭 알아야 할 것 — 제이워크" },
    { property: "og:description", content: "오사카 쇼핑 전에 확인할 면세·반입·기내 규칙." },
    { property: "og:type", content: "article" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: MustKnowPage,
});

function MustKnowPage() {
  return <div className="px-5 pt-5">
    <Button asChild variant="ghost" size="sm" className="-ml-2"><Link to="/shopping/list"><ArrowLeft />쇼핑 리스트</Link></Button>
    <h1 className="mt-3 text-2xl font-bold">쇼핑 전에 꼭 알아야 할 것</h1>
    <div className="mt-6 space-y-4">{MUST_KNOW.map((card) => <article key={card.title} className="rounded-3xl border border-border bg-card p-5 shadow-soft">
      <SourceBadge type={card.sourceType} withSub />
      <h2 className="mt-2 text-lg font-bold">{card.title}</h2>
      <ul className="mt-3 space-y-2 text-sm leading-relaxed">{card.lines.map((line) => <li key={line}>· {line}</li>)}</ul>
      {card.tip && <div className="mt-4"><SourcedNote line={card.tip} /></div>}
    </article>)}</div>
  </div>;
}
