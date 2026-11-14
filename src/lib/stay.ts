import { AREAS, STYLE_MATCH, type TravelStyleId } from "@/data/osakaStay";
import { isStringArray, readStorage } from "@/lib/storage";

export function toggleStayStyle(selected: TravelStyleId[], style: TravelStyleId): TravelStyleId[] {
  if (selected.includes(style)) return selected.filter((item) => item !== style);
  return selected.length < 2 ? [...selected, style] : selected;
}

export function recommendStay(selected: TravelStyleId[]) {
  const styles = [...new Set(selected)].slice(0, 2);
  const ids = [...new Set(styles.flatMap((style) => STYLE_MATCH[style].areas))];
  return ids.map((id, index) => {
    const matched = styles.filter((style) => STYLE_MATCH[style].areas.includes(id));
    return { area: AREAS.find((area) => area.id === id), shared: styles.length === 2 && matched.length === 2, reasons: [...new Set(matched.map((style) => STYLE_MATCH[style].reason))], index };
  }).filter((item) => item.area !== undefined).sort((a, b) => Number(b.shared) - Number(a.shared) || a.index - b.index);
}

export function isReturningVisitor() {
  return readStorage("stay-intro-seen", false, (value): value is boolean => typeof value === "boolean")
    || readStorage("saved", [], isStringArray).length > 0
    || readStorage("briefing-step", 0, (value): value is number => typeof value === "number") > 0
    || readStorage("itinerary", null, (value): value is object => typeof value === "object" && value !== null) !== null;
}

/** Travel-style label without its leading emoji; the data keeps the supplied label verbatim. */
export const plainLabel = (label: string) => label.replace(/^[^\p{L}\p{N}]+/u, "").trim();
