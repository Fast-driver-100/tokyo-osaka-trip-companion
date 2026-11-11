import { createFileRoute } from "@tanstack/react-router";
import { ConfiguredLink } from "@/components/ConfiguredLink";
import { cityList } from "@/data/cities";
import { CityCard } from "@/components/CityCard";

export const Route = createFileRoute("/destinations")({
  head: () => ({
    meta: [
      { title: "도시 고르기 — 제이워크" },
      { name: "description", content: "제이워크에서 준비된 여행 도시를 둘러보세요." },
      { property: "og:title", content: "도시 고르기 — 제이워크" },
      { property: "og:description", content: "도쿄, 오사카 여행 준비를 시작하세요." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Destinations,
});

function Destinations() {
  return (
    <div className="px-5 pt-6">
      <h1 className="text-2xl font-bold">어디로 떠나요?</h1>
      <p className="mt-1 text-sm text-muted-foreground">도시를 골라 여행 준비를 시작하세요.</p>
      <div className="mt-6 space-y-4">
        {cityList.map((c) => (
          <div key={c.id}>
            <CityCard city={c} wide />
            {!c.ready && (
              <ConfiguredLink name="waitlistForm" label="오픈 알림 받기" className="mt-2 h-11 w-full rounded-2xl" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
