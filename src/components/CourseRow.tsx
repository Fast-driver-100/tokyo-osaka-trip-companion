import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { courses, coursePlaces, type Course } from "@/data/courses";
import { useApplyCourse } from "@/hooks/use-apply-course";
import type { ItineraryState } from "@/lib/itinerary-state";

function CourseCard({ course, onApply }: { course: Course; onApply: (course: Course) => void }) {
  const places = coursePlaces(course);
  const areas = [...new Set(places.map((place) => place.area))];
  return <article className="flex w-64 shrink-0 snap-start flex-col rounded-3xl border border-border/60 bg-card p-4 shadow-soft">
    <h3 className="font-bold">{course.title}</h3>
    <p className="mt-1 flex-1 text-sm leading-snug text-muted-foreground">{course.tagline}</p>
    <p className="mt-2 truncate text-xs text-muted-foreground" title={areas.join(" → ")}>{areas.join(" → ")}</p>
    <div className="mt-2 flex flex-wrap gap-1">{places.slice(0, 5).map((place) => <span key={place.id} className="rounded-full bg-secondary px-2 py-1 text-[11px] text-secondary-foreground">{place.name}</span>)}{places.length > 5 && <span className="text-xs text-muted-foreground">외 {places.length - 5}곳</span>}</div>
    <p className="mt-3 text-xs font-semibold text-primary">{coursePlaces(course).length}곳 · {course.duration}</p>
    <Button className="mt-3 h-10 rounded-2xl" onClick={() => onApply(course)}>이 코스로 일정 만들기<ArrowRight /></Button>
  </article>;
}

export function CourseRow({ className = "", inset = true, onApplied }: { className?: string; inset?: boolean; onApplied?: (state: ItineraryState) => void }) {
  const apply = useApplyCourse(onApplied);
  const pad = inset ? "px-5" : "";
  return <section className={className}>
    <h2 className={`${pad} text-xl font-bold leading-snug`}>고르기 귀찮다면 추천 코스로 시작하세요</h2>
    <p className={`${pad} mt-1 text-sm text-muted-foreground`}>계획은 제이워크가 할게요. 출발만 하세요.</p>
    <div className={`mt-4 flex snap-x gap-3 overflow-x-auto pb-2 [scrollbar-width:none] ${pad}`}>
      {courses.map((course) => <CourseCard key={course.id} course={course} onApply={apply} />)}
    </div>
  </section>;
}
