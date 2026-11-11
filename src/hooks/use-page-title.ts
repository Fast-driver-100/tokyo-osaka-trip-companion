import { useEffect } from "react";
import { useLocation } from "@tanstack/react-router";

export function usePageTitle() {
  const pathname = useLocation().pathname;
  useEffect(() => {
    const titles: Record<string, string> = { "/": "제이워크 — 공항에서 10분, 오사카 여행 준비", "/destinations": "도시 고르기 — 제이워크", "/saved": "저장 — 제이워크", "/itinerary": "일정 — 제이워크", "/profile": "프로필 — 제이워크", "/city/osaka": "오사카 여행 준비 — 제이워크", "/city/tokyo": "도쿄 여행 준비 — 제이워크", "/briefing/osaka": "오사카 공항 브리핑 — 제이워크", "/briefing/tokyo": "도쿄 공항 브리핑 — 제이워크" };
    document.title = titles[pathname] ?? "길을 잃었어요 — 제이워크";
  }, [pathname]);
}