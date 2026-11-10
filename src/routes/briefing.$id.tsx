import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/AppShell";

export const Route = createFileRoute("/briefing/$id")({
  head: () => ({
    meta: [
      { title: "공항 브리핑 — 제이워크" },
      { name: "description", content: "제이워크 공항 브리핑 화면" },
      { property: "og:title", content: "공항 브리핑 — 제이워크" },
      { property: "og:description", content: "제이워크 공항 브리핑 화면" },
    ],
  }),
  component: () => <ComingSoon title="공항 브리핑" />,
});
