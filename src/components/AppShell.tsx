import { Link, useLocation } from "@tanstack/react-router";
import { Home, Plane, Heart, CalendarDays, BedDouble } from "lucide-react";
import type { ReactNode } from "react";
import logo from "@/assets/jwalk_logo.asset.json";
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
  const briefing = useLocation().pathname.startsWith("/briefing/");
  return (
    <div className="min-h-screen bg-muted/60">
      <div className="relative mx-auto flex min-h-screen max-w-md flex-col bg-background shadow-soft">
        {!briefing && <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border/60 bg-background/90 px-5 backdrop-blur">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo.url} alt="제이워크 로고" className="h-8 w-8 rounded-lg" />
            <span className="text-base font-bold tracking-tight">제이워크</span>
            <span className="text-xs font-medium text-muted-foreground">J-Walk</span>
          </Link>
        </header>}
        <main className={briefing ? "flex-1" : "flex-1 pb-24"}>{children}</main>
        {!briefing && <nav className="fixed bottom-0 left-1/2 z-30 w-full max-w-md -translate-x-1/2 border-t border-border bg-background/95 backdrop-blur">
          <ul className="grid grid-cols-5 pb-[env(safe-area-inset-bottom)]">
            {tabs.map(({ to, label, icon: Icon, exact }) => (
              <li key={to}>
                <Link
                  to={to}
                  activeOptions={{ exact }}
                  className="relative flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground data-[status=active]:text-primary"
                >
                  <Icon className="h-5 w-5" />
                  {label}
                  {to === "/saved" && saved.length > 0 && (
                    <span className="absolute right-[28%] top-1.5 rounded-full bg-primary px-1.5 text-[10px] text-primary-foreground">
                      {saved.length}
                    </span>
                  )}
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
      <h1 className="text-2xl font-bold">{title}</h1>
      <div className="mt-8 rounded-3xl border border-dashed border-border bg-card p-10 text-center shadow-soft">
        <p className="text-lg font-semibold">곧 만들어져요</p>
        <p className="mt-1 text-sm text-muted-foreground">조금만 기다려 주세요.</p>
      </div>
    </div>
  );
}
