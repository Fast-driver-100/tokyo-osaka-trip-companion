import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import type { CityListItem } from "@/data/cities";
import tokyo from "@/assets/city_tokyo.jpg";
import osaka from "@/assets/city_osaka.jpg";

export const cityImages: Record<string, string> = { tokyo, osaka };

export function CityVisual({ id, className = "" }: { id: string; className?: string }) {
  const img = cityImages[id];
  return img ? (
    <img src={img} alt="" loading="lazy" width={1024} height={768} className={`object-cover ${className}`} />
  ) : (
    <div className={`flex items-center justify-center bg-gradient-to-br from-secondary to-muted ${className}`}>
      <MapPin className="h-8 w-8 text-muted-foreground" />
    </div>
  );
}

export function CityCard({ city, wide = false }: { city: CityListItem; wide?: boolean }) {
  const inner = (
    <div className={`overflow-hidden rounded-3xl border border-border/60 bg-card shadow-soft ${city.ready ? "" : "opacity-55"}`}>
      <CityVisual id={city.id} className={`w-full ${wide ? "h-40" : "h-32"}`} />
      <div className="p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">{city.name}</h3>
          {city.id === "tokyo" && <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">기본 정보</span>}
          {!city.ready && <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">준비 중</span>}
        </div>
        <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{city.tagline}</p>
      </div>
    </div>
  );
  return city.ready ? (
    <Link to="/city/$id" params={{ id: city.id }} className="block">
      {inner}
    </Link>
  ) : (
    inner
  );
}
