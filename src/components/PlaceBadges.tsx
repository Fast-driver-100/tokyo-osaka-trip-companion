import type { Place } from "@/data/cities";
import { SourceBadge } from "@/components/SourceBadge";

const venueLabel = { bar: "술집", cafe: "카페" } as const;
const storeLabel = { official: "공식 매장", resale: "중고·리셀", street: "쇼핑 거리" } as const;

export function PlaceBadges({ place, tags = false }: { place: Place; tags?: boolean }) {
  if (place.mealKind !== "snack" && !place.closedDay && !place.venue && !place.storeType && !place.sourceType && !(tags && place.tags.length)) return null;
  return <div className="mt-2 flex flex-wrap items-center gap-1">
    {place.mealKind === "snack" && <span className="rounded-sm px-1.5 py-0.5 text-[11px] font-semibold leading-none bg-secondary text-secondary-foreground">간식</span>}
    {place.venue && <span className="rounded-sm px-1.5 py-0.5 text-[11px] font-semibold leading-none bg-secondary text-secondary-foreground">{venueLabel[place.venue]}</span>}
    {place.storeType && <span className="rounded-sm px-1.5 py-0.5 text-[11px] font-semibold leading-none bg-accent text-accent-foreground">{storeLabel[place.storeType]}</span>}
    {place.sourceType && <SourceBadge type={place.sourceType} />}
    {place.closedDay && <span className="rounded-sm px-1.5 py-0.5 text-[11px] font-semibold leading-none border border-destructive/30 text-destructive">{place.closedDay} 휴무</span>}
    {tags && place.tags.map((t) => <span key={t} className="px-0.5 py-0.5 text-[11px] text-muted-foreground">#{t}</span>)}
  </div>;
}
