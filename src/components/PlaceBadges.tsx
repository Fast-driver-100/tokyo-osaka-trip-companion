import type { Place } from "@/data/cities";
import { SourceBadge } from "@/components/SourceBadge";

const storeLabel = { official: "공식 매장", resale: "중고·리셀", street: "쇼핑 거리" } as const;

export function PlaceBadges({ place, tags = false }: { place: Place; tags?: boolean }) {
  if (place.mealKind !== "snack" && !place.closedDay && !place.storeType && !place.sourceType && !(tags && place.tags.length)) return null;
  return <div className="mt-1.5 flex flex-wrap gap-1">
    {place.mealKind === "snack" && <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-secondary-foreground">간식</span>}
    {place.storeType && <span className="rounded-full border border-primary/40 bg-primary/5 px-2 py-0.5 text-[11px] font-semibold text-primary">{storeLabel[place.storeType]}</span>}
    {place.sourceType && <SourceBadge type={place.sourceType} />}
    {place.closedDay && <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">정기휴무: {place.closedDay}</span>}
    {tags && place.tags.map((t) => <span key={t} className="rounded-full bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground">#{t}</span>)}
  </div>;
}
