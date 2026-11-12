import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { StayArea } from "@/data/osakaStay";

export function StayAreaCard({ area, shared = false, reasons = [] }: { area: StayArea; shared?: boolean; reasons?: string[] }) {
  return <article className="rounded-3xl border border-border bg-card p-5 shadow-soft">
    {shared && <p className="mb-3 text-sm font-bold text-primary">두 가지 다 만족</p>}
    <Button asChild variant="ghost" className="h-auto w-full justify-between whitespace-normal p-0 text-left hover:bg-transparent">
      <Link to="/stay/$id" params={{ id: area.id }}><span><span className="block text-lg font-bold">{area.name}</span><span className="mt-1 block text-xs font-normal text-muted-foreground" lang="ja">{area.nameJa}</span></span><ArrowUpRight /></Link>
    </Button>
    <div className="mt-3 flex items-center justify-between"><span className={area.tier === "비추천" ? "rounded-lg bg-destructive/10 px-2 py-1 text-xs font-semibold text-destructive" : "rounded-lg bg-primary/10 px-2 py-1 text-xs font-semibold text-primary"}>{area.tier}</span><span aria-label={`상대적인 숙소 가격대 ${area.priceTier}단계`}>{"💰".repeat(area.priceTier)}</span></div>
    {area.priceNote && <p className="mt-2 text-right text-xs text-muted-foreground">{area.priceNote}</p>}
    <p className="mt-3 text-sm leading-relaxed">{area.oneLiner}</p>
    {reasons.map((reason) => <p key={reason} className="mt-4 border-t border-border pt-3 text-sm leading-relaxed text-muted-foreground">{reason}</p>)}
    <Button asChild variant="link" className="mt-2 h-11 px-0"><Link to="/stay/$id" params={{ id: area.id }}>동네 자세히 보기<ArrowUpRight /></Link></Button>
  </article>;
}