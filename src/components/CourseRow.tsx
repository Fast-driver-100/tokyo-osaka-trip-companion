import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { courses, coursePlaces, type Course } from "@/data/courses";
import { useApplyCourse } from "@/hooks/use-apply-course";
import type { ItineraryState } from "@/lib/itinerary-state";

function CourseCard({ course, onApply }: { course: Course; onApply: (course: Course) => void }) {
  const places = coursePlaces(course);
  return <article className="flex w-[17rem] shrink-0 snap-start flex-col rounded-md border border-foreground/15 bg-card">
    <div className="flex items-center justify-between border-b border-foreground/10 px-4 py-2 text-xs font-bold text-muted-foreground"><span>{course.duration}</span><span className="tabular-nums">{places.length}곳</span></div>
    <div className="flex flex-1 flex-col px-4 pb-4 pt-3">
      <h3 className="text-heading">{course.title}</h3>
      <p className="mt-1 text-sm leading-snug text-muted-foreground">{course.tagline}</p>
      <ol className="mt-3 flex-1 space-y-1">{places.slice(0, 5).map((place, i) => <li key={place.id} className="flex gap-2 text-[0.8125rem]"><span className="w-3 shrink-0 font-bold tabular-nums text-primary">{i + 1}</span><span className="truncate">{place.name}</span></li>)}{places.length > 5 && <li className="pl-5 text-xs text-muted-foreground">외 {places.length - 5}곳</li>}</ol>
      <Button variant="secondary" className="mt-4 h-11" onClick={() => onApply(course)}>이 코스로 일정 짜기</Button>
    </div>
  </article>;
}

export function CourseRow({ className = "", inset = true, onApplied }: { className?: string; inset?: boolean; onApplied?: (state: ItineraryState) => void }) {
  const { choose, apply, pending, cancel, savedCount } = useApplyCourse(onApplied);
  const pad = inset ? "px-5" : "";
  return <section className={className}>
    <div className={inset ? "mx-5" : ""}><h2 className="rule-top text-heading">추천 코스</h2>
    <p className="mt-1 text-sm text-muted-foreground">고르기 귀찮을 때 쓰세요. 누르면 장소가 저장되고 일정이 바로 짜여요.</p></div>
    <div className={`mt-4 flex snap-x gap-3 overflow-x-auto pb-2 [scrollbar-width:none] ${pad}`}>
      {courses.map((course) => <CourseCard key={course.id} course={course} onApply={choose} />)}
    </div>
    <AlertDialog open={pending !== null} onOpenChange={(open) => { if (!open) cancel(); }}>
      <AlertDialogContent className="w-[calc(100%-2.5rem)] max-w-sm rounded-md">
        <AlertDialogHeader className="text-left">
          <AlertDialogTitle>이 코스로 새로 짤까요?</AlertDialogTitle>
          <AlertDialogDescription>{savedCount ? `저장한 ${savedCount}곳과 지금 일정이 이 코스로 바뀌어요. 저장한 곳을 남기려면 더하기를 고르세요.` : "지금 일정이 이 코스로 바뀌어요."}</AlertDialogDescription>
        </AlertDialogHeader>
        <div className="grid gap-2">
          <Button className="h-12" onClick={() => { if (pending) apply(pending, "replace"); }}>이 코스로 새로 시작</Button>
          {savedCount > 0 && <Button variant="outline" className="h-12" onClick={() => { if (pending) apply(pending, "add"); }}>저장한 곳에 더하기</Button>}
          <AlertDialogCancel className="mt-0 h-11 border-0">취소</AlertDialogCancel>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  </section>;
}
