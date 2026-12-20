import { MapPin } from "lucide-react";
import type { Place } from "@/data/cities";
import { mapSearchUrl } from "@/lib/maps";
import { trackEvent } from "@/lib/track";

/** Opens one place in Google Maps. The only place-level map link in the app. */
export function PlaceMapLink({ place, className = "" }: { place: Place; className?: string }) {
  return <a href={mapSearchUrl(place.mapQuery)} target="_blank" rel="noopener noreferrer" aria-label={`${place.name} 지도에서 보기`} onClick={() => trackEvent("map_open", { place_id: place.id })} className={`inline-flex min-h-10 items-center gap-1 text-xs font-bold text-primary underline-offset-4 hover:underline ${className}`}><MapPin className="h-3.5 w-3.5" aria-hidden="true" />지도</a>;
}
