import { Heart, Landmark, UtensilsCrossed, ShoppingBag, MoonStar, Sparkles } from "lucide-react";
import type { Category, Place } from "@/data/cities";
import { useSaved } from "@/context/SavedContext";
import { Button } from "@/components/ui/button";
import { PlaceBadges } from "@/components/PlaceBadges";

export const catStyle: Record<Category, { icon: typeof Heart; cls: string }> = {
  sight: { icon: Landmark, cls: "bg-cat-sight" },
  food: { icon: UtensilsCrossed, cls: "bg-cat-food" },
  shop: { icon: ShoppingBag, cls: "bg-cat-shop" },
  night: { icon: MoonStar, cls: "bg-cat-night" },
  experience: { icon: Sparkles, cls: "bg-cat-exp" },
};

export function PlaceCard({ place }: { place: Place }) {
  const { isSaved, toggle, ready } = useSaved();
  const saved = isSaved(place.id);
  const { icon: Icon, cls } = catStyle[place.category];
  return (
    <div className="flex gap-4 rounded-3xl border border-border/60 bg-card p-3 shadow-soft">
      <div className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl ${cls}`}>
        <Icon className="h-8 w-8 text-foreground/70" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h4 className="font-bold leading-tight">{place.name}</h4>
          <Button variant="ghost" size="icon"
            disabled={!ready}
            onClick={() => toggle(place.id)}
            aria-label={saved ? "저장 해제" : "저장"}
            aria-pressed={saved}
            className="-m-1 rounded-full p-1"
          >
            <Heart className={`h-5 w-5 ${saved ? "fill-primary text-primary" : "text-muted-foreground"}`} />
          </Button>
        </div>
        {place.nameJa && <p className="mt-0.5 text-xs text-muted-foreground">{place.nameJa}</p>}
        <p className="mt-0.5 text-xs text-muted-foreground">
          {place.area} · 머무름 {place.stayMin}분
        </p>
        <PlaceBadges place={place} />
        <p className="mt-1.5 text-sm leading-snug">{place.note}</p>
        <div className="mt-2 flex flex-wrap gap-1">
          {place.tags.map((t) => (
            <span key={t} className="rounded-full bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground">
              #{t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
