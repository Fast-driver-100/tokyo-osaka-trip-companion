import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/AppShell";

export const Route = createFileRoute("/saved")({
  head: () => ({
    meta: [
      { title: "저장 — 제이워크" },
      { name: "description", content: "제이워크 저장 화면" },
      { property: "og:title", content: "저장 — 제이워크" },
      { property: "og:description", content: "제이워크 저장 화면" },
    ],
  }),
  component: () => <ComingSoon title="저장" />,
});
