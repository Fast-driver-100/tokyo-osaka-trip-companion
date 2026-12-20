import { placeById, type Place } from "@/data/cities";

export interface Course {
  id: string;
  title: string;
  tagline: string;
  duration: "하루" | "반나절";
  /** Suggested start of the day. A planning default, not an opening hour. */
  start: string;
  /** Existing Osaka place ids, in visiting order. A course is always one day. */
  placeIds: string[];
}

export const courses: Course[] = [
  { id: "classic", title: "첫 오사카 클래식", tagline: "우메다에서 도톤보리 야경까지, 처음이라면 이 코스", duration: "하루", start: "11:00", placeIds: ["os-umeda", "umeda-hanadako", "namba-mizuno", "os-dotonbori", "namba-kinryu"] },
  { id: "foodie", title: "먹방 하루", tagline: "간식부터 쿠시카츠까지, 먹다 보면 하루가 끝나요", duration: "하루", start: "11:00", placeIds: ["umeda-ikayaki", "namba-mizuno", "os-kuromon", "shinsekai-daruma", "namba-kinryu"] },
  { id: "streetwear", title: "스트릿 쇼핑 하루", tagline: "오렌지 스트리트에서 공식 매장과 중고 편집숍을 한 번에", duration: "하루", start: "11:00", placeIds: ["horie-orange", "horie-supreme", "horie-bape", "horie-kindal-horie", "horie-rinkan"] },
  { id: "light", title: "즉흥 반나절", tagline: "걷고 먹으며 가볍게 도는 코스", duration: "반나절", start: "17:00", placeIds: ["os-kushikatsu", "tennoji-yamachan", "namba-kinryu", "os-dotonbori"] },
  { id: "usj", title: "유니버설시티 하루", tagline: "파크는 하루를 통으로 비워두세요", duration: "하루", start: "09:00", placeIds: ["os-usj", "usj-shakeshack", "usj-fugetsu"] },
];

export const courseById = (id: string): Course | undefined => courses.find((course) => course.id === id);

export function coursePlaces(course: Course): Place[] {
  return course.placeIds.flatMap((id) => {
    const place = placeById(id);
    return place ? [place] : [];
  });
}
