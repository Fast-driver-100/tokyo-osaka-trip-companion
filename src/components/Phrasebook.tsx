import { useState } from "react";
import { Copy, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { phrases } from "@/data/phrases";

export function Phrasebook() {
  const [shown, setShown] = useState<string | null>(null);
  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); toast.success("복사했어요"); } catch { toast.error("복사하지 못했어요. 다시 시도해 주세요."); }
  };
  return <section className="px-5 pb-10 pt-10">
    <h2 className="text-xl font-bold">알아두면 좋은 일본어</h2>
    <ul className="mt-4 space-y-2">{phrases.map((p) => <li key={p.ja} className="flex items-center gap-2 rounded-2xl border border-border/60 bg-card p-3 shadow-soft">
      <button className="min-w-0 flex-1 text-left" onClick={() => setShown(p.ja)} aria-label={`${p.ko} 크게 보기`}>
        <p className="text-lg font-bold">{p.ko}</p>
        <p className="mt-0.5 text-sm" lang="ja">{p.ja}</p>
        <p className="text-xs text-muted-foreground">{p.reading}</p>
      </button>
      <Button variant="outline" size="sm" onClick={() => copy(p.ja)} aria-label={`${p.ko} 일본어 복사`}><Copy />복사</Button>
    </li>)}</ul>
    {shown && <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex flex-col bg-background p-6">
      <div className="flex flex-1 items-center justify-center"><p lang="ja" className="break-words text-center text-5xl font-extrabold leading-tight">{shown}</p></div>
      <Button className="h-14 rounded-2xl text-base" onClick={() => setShown(null)}><X />닫기</Button>
    </div>}
  </section>;
}
