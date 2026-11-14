import { getCity, placeById, type Place } from "@/data/cities";

export type CourseRef = { id: string } | { name: string };
export interface Course {
  id: string;
  title: string;
  tagline: string;
  days: number;
  duration: "하루" | "반나절";
  refs: CourseRef[];
}

export const courses: Course[] = [
  { id: "classic", title: "첫 오사카 클래식", tagline: "우메다에서 도톤보리 야경까지, 처음이라면 이 코스", days: 1, duration: "하루", refs: [{ name: "우메다 스카이빌딩" }, { id: "umeda-hanadako" }, { name: "도톤보리" }, { id: "namba-mizuno" }, { id: "namba-kinryu" }] },
  { id: "foodie", title: "먹방 하루", tagline: "간식부터 쿠시카츠까지, 먹다 보면 하루가 끝나요", days: 1, duration: "하루", refs: [{ id: "umeda-ikayaki" }, { id: "namba-mizuno" }, { name: "구로몬시장" }, { id: "shinsekai-daruma" }, { id: "namba-kinryu" }] },
  { id: "streetwear", title: "스트릿 쇼핑 하루", tagline: "오렌지 스트리트에서 공식 매장과 중고 편집숍을 한 번에", days: 1, duration: "하루", refs: [{ id: "horie-orange" }, { id: "horie-supreme" }, { id: "horie-bape" }, { id: "horie-kindal-horie" }, { id: "horie-rinkan" }] },
  { id: "light", title: "즉흥 반나절", tagline: "걷고 먹으며 가볍게 도는 코스", days: 1, duration: "반나절", refs: [{ name: "신세카이" }, { id: "tennoji-yamachan" }, { id: "namba-kinryu" }, { name: "도톤보리" }] },
  { id: "usj", title: "유니버설시티 하루", tagline: "파크는 하루를 통으로 비워두세요", days: 1, duration: "하루", refs: [{ name: "유니버설" }, { id: "usj-shakeshack" }, { id: "usj-fugetsu" }] },
];

/** Resolves refs to existing Osaka places; unmatched refs are skipped. Exact name wins over partial match. */
export function coursePlaces(course: Course): Place[] {
  const places = getCity("osaka")?.places ?? [];
  const osakaPlace = (id: string) => { const place = placeById(id); return place?.city === "osaka" ? place : undefined; };
  const found = course.refs.flatMap((ref) => {
    const place = "id" in ref ? osakaPlace(ref.id) : places.find((p) => p.name === ref.name) ?? places.find((p) => p.name.includes(ref.name));
    return place ? [place] : [];
  });
  return found.filter((place, index) => found.findIndex((p) => p.id === place.id) === index);
}
