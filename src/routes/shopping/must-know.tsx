import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink } from "lucide-react";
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
  return <div className="px-5 pt-3">
    <Button asChild variant="ghost" className="-ml-3 min-h-11 px-3 text-muted-foreground"><Link to="/shopping/list"><ArrowLeft />쇼핑 목록</Link></Button>
    <h1 className="mt-3 text-display">사기 전에<br />알아 둘 것</h1>
    <p className="mt-3 text-body text-muted-foreground">면세, 반입 금지 품목, 기내 반입 규칙이에요. 공식 정보 위주로 모았어요.</p>
    <div className="mt-6 space-y-12 pb-6">{MUST_KNOW.map((card) => <article key={card.title} className="rule-top">
      <h2 className="text-heading">{card.title}</h2>
      <div className="mt-2"><SourceBadge type={card.sourceType} withSub checked={card.checked} /></div>
      <ul className="mt-4 space-y-2.5 text-sm leading-relaxed">{card.lines.map((line) => <li key={line} className="flex gap-2.5"><span aria-hidden="true" className="mt-[0.6rem] h-1 w-1 shrink-0 rounded-full bg-foreground/50" /><span>{line}</span></li>)}</ul>
      {card.link && <a href={card.link.href} target="_blank" rel="noopener noreferrer" className="mt-4 flex min-h-12 items-center justify-between gap-3 border-y border-border py-3 text-sm font-semibold"><span>{card.link.label}</span><ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" /></a>}
      {card.tip && <div className="mt-4"><SourcedNote line={card.tip} /></div>}
    </article>)}</div>
  </div>;
}
