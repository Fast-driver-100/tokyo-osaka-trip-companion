import { Link, useLocation } from "@tanstack/react-router";
import { Home, Plane, Heart, CalendarDays, BedDouble } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { useSaved } from "@/context/SavedContext";

const tabs = [
  { to: "/stay", label: "숙소", icon: BedDouble, exact: false },
  { to: "/", label: "홈", icon: Home, exact: true },
  { to: "/destinations", label: "여행", icon: Plane, exact: false },
  { to: "/saved", label: "저장", icon: Heart, exact: false },
  { to: "/itinerary", label: "일정", icon: CalendarDays, exact: false },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { saved } = useSaved();
  // Static pages can be served for another path; remounting after load redraws the active tab for the real one.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const briefing = useLocation().pathname.startsWith("/briefing/");
  return (
    <div className="min-h-dvh bg-[oklch(0.94_0.008_85)]">
      <div className="relative mx-auto flex min-h-dvh max-w-md flex-col bg-background">
        {!briefing && <header className="sticky top-0 z-30 bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
          <div className="flex h-14 items-center justify-between border-b border-foreground/10 px-5">
            <Link to="/" className="-mx-1 flex min-h-11 items-center gap-2 rounded-md px-1">
              <img src={`${import.meta.env.BASE_URL}icon-192.png`} alt="" className="h-6 w-6 rounded-md" />
              <span className="text-base font-extrabold tracking-[-0.04em]">제이워크</span>
              <span className="text-xs font-semibold text-muted-foreground">J-Walk</span>
            </Link>
          </div>
        </header>}
        <main className={briefing ? "flex-1" : "flex-1 pb-[calc(var(--tabbar-height)+env(safe-area-inset-bottom)+1.5rem)]"}>{children}</main>
        {!briefing && <nav aria-label="주요 메뉴" className="fixed bottom-0 left-1/2 z-30 w-full max-w-md -translate-x-1/2 border-t border-foreground/10 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
          <ul key={mounted ? "ready" : "static"} className="grid h-[var(--tabbar-height)] grid-cols-5">
            {tabs.map(({ to, label, icon: Icon, exact }) => (
              <li key={to} className="flex">
                <Link
                  to={to}
                  activeOptions={{ exact }}
                  className="group relative flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold tracking-[-0.01em] text-muted-foreground transition-colors data-[status=active]:text-foreground"
                >
                  <span aria-hidden="true" className="absolute inset-x-4 top-0 h-[3px] rounded-b-sm bg-primary opacity-0 transition-opacity group-data-[status=active]:opacity-100 motion-reduce:transition-none" />
                  <span className="relative">
                    <Icon className="h-[1.375rem] w-[1.375rem]" strokeWidth={1.6} />
                    {to === "/saved" && saved.length > 0 && (
                      <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-sm bg-primary px-1 text-[10px] font-bold leading-none text-primary-foreground tabular-nums">
                        {saved.length}
                      </span>
                    )}
                  </span>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>}
      </div>
    </div>
  );
}

export function ComingSoon({ title }: { title: string }) {
  return (
    <div className="px-5 pt-8">
      <h1 className="text-display">{title}</h1>
      <p className="mt-6 text-body text-muted-foreground">아직 만드는 중이에요.</p>
    </div>
  );
}
