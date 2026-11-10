import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/AppShell";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "프로필 — 제이워크" },
      { name: "description", content: "제이워크 프로필 화면" },
      { property: "og:title", content: "프로필 — 제이워크" },
      { property: "og:description", content: "제이워크 프로필 화면" },
    ],
  }),
  component: () => <ComingSoon title="프로필" />,
});
