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
    <div className={city.ready ? "" : "opacity-50"}>
      <CityVisual id={city.id} className={`w-full rounded-md ${wide ? "h-44" : "h-32"}`} />
      <div className="mt-2.5 flex items-baseline justify-between gap-2">
        <h3 className="text-[1.1875rem] font-extrabold tracking-[-0.035em]">{city.name}</h3>
        {city.id === "tokyo" && <span className="text-xs font-semibold text-muted-foreground">기본 정보만</span>}
        {!city.ready && <span className="text-xs font-semibold text-muted-foreground">준비 중</span>}
      </div>
      <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">{city.tagline}</p>
    </div>
  );
  return city.ready ? (
    <Link to="/city/$id" params={{ id: city.id }} className="block rounded-md">
      {inner}
    </Link>
  ) : (
    inner
  );
}
