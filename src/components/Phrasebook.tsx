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
  return <section className="mx-5 mb-10 mt-12">
    <h2 className="rule-top text-heading">현지에서 바로 쓰는 일본어</h2>
    <p className="mt-1 text-sm text-muted-foreground">문장을 누르면 크게 띄워요. 화면을 직원에게 보여 주세요.</p>
    <ul className="rows mt-2">{phrases.map((p) => <li key={p.ja} className="flex items-center gap-2 py-3">
      <button className="min-w-0 flex-1 text-left" onClick={() => setShown(p.ja)} aria-label={`${p.ko} 크게 보기`}>
        <p className="text-base font-bold tracking-[-0.02em]">{p.ko}</p>
        <p className="mt-0.5 text-[0.9375rem]" lang="ja">{p.ja}</p>
        <p className="text-xs text-muted-foreground">{p.reading}</p>
      </button>
      <Button variant="ghost" size="icon" className="h-11 w-11 shrink-0 text-muted-foreground" onClick={() => copy(p.ja)} aria-label={`${p.ko} 일본어 복사`}><Copy /></Button>
    </li>)}</ul>
    {shown && <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex flex-col bg-background p-6">
      <div className="flex flex-1 items-center justify-center"><p lang="ja" className="break-words text-center text-5xl font-extrabold leading-tight tracking-[-0.02em]">{shown}</p></div>
      <Button variant="secondary" className="mb-[env(safe-area-inset-bottom)] h-14 text-base" onClick={() => setShown(null)}><X />닫기</Button>
    </div>}
  </section>;
}
