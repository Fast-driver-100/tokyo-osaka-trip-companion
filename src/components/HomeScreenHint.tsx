import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { readStorage, writeStorage } from "@/lib/storage";

export function HomeScreenHint() {
  const [visible, setVisible] = useState(false);
  useEffect(() => { setVisible(!readStorage("home-hint-dismissed", false, (value): value is boolean => typeof value === "boolean")); }, []);
  if (!visible) return null;
  return <aside className="mx-5 mt-8 flex items-start gap-2 border-l-2 border-primary pl-3"><p className="min-w-0 flex-1 text-xs leading-relaxed text-muted-foreground"><strong className="font-bold text-foreground">홈 화면에 추가해 두세요.</strong> 공항에서 주소를 다시 찾을 필요 없이 바로 열려요. 사파리 공유 버튼에서 ‘홈 화면에 추가’를 누르면 돼요.</p><Button size="icon" variant="ghost" aria-label="홈 화면 추가 안내 닫기" className="h-7 w-7 shrink-0" onClick={() => { setVisible(false); writeStorage("home-hint-dismissed", true); }}><X /></Button></aside>;
}