import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { readStorage, writeStorage } from "@/lib/storage";

export function HomeScreenHint() {
  const [visible, setVisible] = useState(false);
  useEffect(() => { setVisible(!readStorage("home-hint-dismissed", false, (value): value is boolean => typeof value === "boolean")); }, []);
  if (!visible) return null;
  return <aside className="mx-5 mt-4 flex items-start gap-2 rounded-lg border border-border bg-muted p-3"><p className="min-w-0 flex-1 text-xs leading-relaxed">홈 화면에 추가하면 공항에서 더 빨리 열 수 있어요. (공유 버튼 → 홈 화면에 추가)</p><Button size="icon" variant="ghost" aria-label="홈 화면 추가 안내 닫기" className="h-7 w-7 shrink-0" onClick={() => { setVisible(false); writeStorage("home-hint-dismissed", true); }}><X /></Button></aside>;
}