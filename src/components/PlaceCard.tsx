import { Heart, Landmark, UtensilsCrossed, ShoppingBag, MoonStar, Sparkles } from "lucide-react";
import type { Category, Place } from "@/data/cities";
import { useSaved } from "@/context/SavedContext";
import { PlaceBadges } from "@/components/PlaceBadges";
import { PlaceMapLink } from "@/components/PlaceMapLink";

export const catStyle: Record<Category, { icon: typeof Heart; cls: string }> = {
  sight: { icon: Landmark, cls: "bg-cat-sight" },
  food: { icon: UtensilsCrossed, cls: "bg-cat-food" },
  shop: { icon: ShoppingBag, cls: "bg-cat-shop" },
  night: { icon: MoonStar, cls: "bg-cat-night" },
  experience: { icon: Sparkles, cls: "bg-cat-exp" },
};

/** One place as a list row. Place lists wrap these in a `rows` container for hairline dividers. */
export function PlaceCard({ place }: { place: Place }) {
  const { isSaved, toggle, ready } = useSaved();
  const saved = isSaved(place.id);
  const { icon: Icon, cls } = catStyle[place.category];
  return (
    <article className="flex gap-3.5 py-4">
      <div className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${cls}`}>
        <Icon className="h-[1.125rem] w-[1.125rem] text-foreground/70" strokeWidth={1.75} />
      </div>
      <div className="min-w-0 flex-1">
        <h4 className="text-base font-bold leading-snug tracking-[-0.025em]">{place.name}</h4>
        {place.nameJa && <p className="text-ja mt-0.5" lang="ja">{place.nameJa}</p>}
        <p className="mt-1 flex gap-2 text-xs font-medium text-muted-foreground"><span>{place.area}</span><span className="text-foreground/25" aria-hidden="true">|</span><span>약 {place.stayMin}분</span></p>
        <PlaceBadges place={place} />
        <p className="mt-2 text-sm leading-relaxed text-foreground/80">{place.note}</p>
        {place.tags.length > 0 && <p className="mt-1.5 text-xs text-muted-foreground">{place.tags.map((t) => `#${t}`).join("  ")}</p>}
        <PlaceMapLink place={place} className="-mb-2" />
      </div>
      <button
        type="button"
        disabled={!ready}
        onClick={() => toggle(place.id)}
        aria-label={saved ? `${place.name} 저장 해제` : `${place.name} 저장`}
        aria-pressed={saved}
        className="-mr-2 -mt-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-md transition-transform active:scale-90 disabled:opacity-40 motion-reduce:active:scale-100"
      >
        <Heart className={`h-5 w-5 transition-colors ${saved ? "fill-primary text-primary" : "text-foreground/45"}`} strokeWidth={1.75} />
      </button>
    </article>
  );
}
