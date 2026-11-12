import { SOURCE_LABEL, type SourceType, type SourcedLine } from "@/data/osakaShopping";

export function SourceBadge({ type, withSub = false }: { type: SourceType; withSub?: boolean }) {
  const label = SOURCE_LABEL[type];
  const cls = type === "official" ? "border-primary/40 bg-primary/5 text-primary" : "border-border bg-secondary text-secondary-foreground";
  return <span className="inline-flex flex-wrap items-center gap-1.5">
    <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${cls}`}>{label.badge}</span>
    {withSub && label.sub && <span className="text-[11px] text-muted-foreground">{label.sub}</span>}
  </span>;
}

export function SourcedNote({ line }: { line: SourcedLine }) {
  return <div className="rounded-2xl bg-muted p-3 text-sm"><SourceBadge type={line.sourceType} withSub /><p className="mt-1.5 leading-relaxed">{line.text}</p></div>;
}
