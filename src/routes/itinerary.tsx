import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/AppShell";

export const Route = createFileRoute("/itinerary")({
  head: () => ({
    meta: [
      { title: "일정 — 제이워크" },
      { name: "description", content: "제이워크 일정 화면" },
      { property: "og:title", content: "일정 — 제이워크" },
      { property: "og:description", content: "제이워크 일정 화면" },
    ],
  }),
  component: () => <ComingSoon title="일정" />,
});
