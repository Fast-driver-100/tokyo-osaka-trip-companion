import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import type { StayArea } from "@/data/osakaStay";

const priceLabel = { 1: "저렴한 편", 2: "보통", 3: "비싼 편" } as const;

/** A stay area set like a station sign: Korean name large, Japanese under it, then the one-line verdict. */
export function StayAreaCard({ area, shared = false, reasons = [] }: { area: StayArea; shared?: boolean; reasons?: string[] }) {
  const avoid = area.tier === "비추천";
  return <article className="py-5">
    <Link to="/stay/$id" params={{ id: area.id }} className="group -mx-2 block rounded-md px-2 py-1">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className={`mt-1.5 h-9 w-1 shrink-0 rounded-full ${avoid ? "bg-destructive/70" : "bg-primary"}`} />
        <div className="min-w-0 flex-1">
          <p className="text-[0.6875rem] font-bold text-muted-foreground">{shared ? "두 가지 다 맞는 동네" : area.tier}</p>
          <h3 className="mt-0.5 text-[1.375rem] font-extrabold leading-tight tracking-[-0.04em]">{area.name}</h3>
          <p className="text-ja mt-0.5" lang="ja">{area.nameJa}</p>
        </div>
        <span className="mt-1 flex shrink-0 items-center gap-0.5 text-xs font-semibold text-muted-foreground">
          <span>숙박비 {priceLabel[area.priceTier]}</span>
          <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
      <p className="mt-3 pl-4 text-sm leading-relaxed text-foreground/85">{area.oneLiner}</p>
      {area.priceNote && <p className="mt-1 pl-4 text-xs text-muted-foreground">{area.priceNote}</p>}
    </Link>
    {reasons.map((reason) => <p key={reason} className="ml-4 mt-3 border-l-2 border-primary/50 pl-3 text-sm leading-relaxed text-muted-foreground">{reason}</p>)}
  </article>;
}
