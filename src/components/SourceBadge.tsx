import { SOURCE_LABEL, type SourceType, type SourcedLine } from "@/data/osakaShopping";

export function SourceBadge({ type, withSub = false }: { type: SourceType; withSub?: boolean }) {
  const label = SOURCE_LABEL[type];
  const cls = type === "official" ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground";
  return <span className="inline-flex flex-wrap items-center gap-1.5">
    <span className={`rounded-sm px-1.5 py-0.5 text-[11px] font-semibold leading-none ${cls}`}>{label.badge}</span>
    {withSub && label.sub && <span className="text-[11px] text-muted-foreground">{label.sub}</span>}
  </span>;
}

export function SourcedNote({ line }: { line: SourcedLine }) {
  return <div className="border-l-2 border-primary/60 py-0.5 pl-3 text-sm"><SourceBadge type={line.sourceType} withSub /><p className="mt-1.5 leading-relaxed text-foreground/85">{line.text}</p></div>;
}
