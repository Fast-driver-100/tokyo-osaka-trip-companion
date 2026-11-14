import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, ChevronDown, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SourceBadge, SourcedNote } from "@/components/SourceBadge";
import { ALL_SHOPPING_ITEMS, SHOPPING_CATEGORIES, SHOPPING_FOOTNOTE, SHOPPING_TIPS, type ShoppingItem } from "@/data/osakaShopping";
import { isStringArray, readStorage, writeStorage } from "@/lib/storage";
import { Chip } from "@/components/Chip";

export const Route = createFileRoute("/shopping/list")({
  head: () => ({ meta: [
    { title: "오사카 쇼핑 리스트 — 제이워크" },
    { name: "description", content: "유튜버들이 공통으로 추천한 오사카 쇼핑 리스트와 쇼핑 꿀팁." },
    { property: "og:title", content: "오사카 쇼핑 리스트 — 제이워크" },
    { property: "og:description", content: "드럭스토어, 선물, 술, 편의점, 패션까지 카테고리별 쇼핑 리스트." },
    { property: "og:type", content: "article" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: ShoppingListPage,
});

interface Checklist { picked: string[]; bought: string[] }
const KEY = "shopping-checklist";
const validChecklist = (v: unknown): v is Checklist => typeof v === "object" && v !== null && isStringArray((v as Checklist).picked) && isStringArray((v as Checklist).bought);

function ItemCard({ item, picked, onToggle }: { item: ShoppingItem; picked: boolean; onToggle: () => void }) {
  return <article className="flex gap-3 py-4">
    <div className="min-w-0 flex-1">
      <h3 className="text-base font-bold leading-snug tracking-[-0.025em]">{item.name}</h3>
      <p className="text-ja mt-0.5" lang="ja">{item.nameJa}</p>
      <div className="mt-2"><SourceBadge type={item.sourceType} /></div>
      <p className="mt-2 text-sm leading-relaxed text-foreground/80">{item.reason}</p>
      {item.caution && <p className="mt-1.5 text-sm leading-relaxed text-foreground/70">{item.caution}</p>}
      {item.tip && <div className="mt-3"><SourcedNote line={item.tip} /></div>}
    </div>
    <button type="button" aria-pressed={picked} onClick={onToggle} aria-label={`${item.name} ${picked ? "빼기" : "담기"}`} className={`-mr-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-md border transition-colors ${picked ? "border-foreground bg-foreground text-background" : "border-input text-foreground/60 hover:border-foreground"}`}>
      {picked ? <Check className="h-5 w-5" strokeWidth={2.25} /> : <Plus className="h-5 w-5" strokeWidth={1.75} />}
    </button>
  </article>;
}

function ShoppingListPage() {
  const [tab, setTab] = useState(SHOPPING_CATEGORIES[0]!.id);
  const [list, setList] = useState<Checklist>({ picked: [], bought: [] });
  const [ready, setReady] = useState(false);
  const [showChecklist, setShowChecklist] = useState(false);
  const [tipsOpen, setTipsOpen] = useState(false);
  useEffect(() => { setList(readStorage(KEY, { picked: [], bought: [] }, validChecklist)); setReady(true); }, []);
  const update = (next: Checklist) => { setList(next); writeStorage(KEY, next); };
  const togglePick = (id: string) => update(list.picked.includes(id) ? { picked: list.picked.filter((x) => x !== id), bought: list.bought.filter((x) => x !== id) } : { ...list, picked: [...list.picked, id] });
  const toggleBought = (id: string) => update({ ...list, bought: list.bought.includes(id) ? list.bought.filter((x) => x !== id) : [...list.bought, id] });
  const category = SHOPPING_CATEGORIES.find((c) => c.id === tab)!;
  const pickedItems = ALL_SHOPPING_ITEMS.filter((item) => list.picked.includes(item.id));

  return <div className="px-5 pt-3">
    <div className="flex items-center justify-between">
      <Button asChild variant="ghost" className="-ml-3 min-h-11 px-3 text-muted-foreground"><Link to="/briefing/$id" params={{ id: "osaka" }}><ArrowLeft />브리핑</Link></Button>
      <Button asChild variant="ghost" className="-mr-3 min-h-11 px-3 text-primary"><Link to="/shopping/must-know">사기 전에 알 것</Link></Button>
    </div>
    <h1 className="mt-3 text-display">오사카에서 살 것</h1>
    <p className="mt-3 text-body text-muted-foreground">여러 유튜버가 겹쳐서 추천한 것만 모았어요. 오른쪽 + 를 누르면 내 목록에 담겨요.</p>
    <section className="mt-7 rounded-md border border-foreground/15 bg-card">
      <button type="button" disabled={!ready} aria-expanded={showChecklist} onClick={() => setShowChecklist((v) => !v)} className="flex min-h-14 w-full items-center justify-between gap-3 px-4 text-left disabled:opacity-50">
        <span className="text-base font-bold tracking-[-0.02em]">내 목록</span>
        <span className="flex items-center gap-2 text-sm font-semibold tabular-nums text-muted-foreground">{pickedItems.length ? `${list.bought.length}/${pickedItems.length} 샀어요` : "비어 있어요"}<ChevronDown className={`h-4 w-4 transition-transform ${showChecklist ? "rotate-180" : ""}`} /></span>
      </button>
      {showChecklist && <div className="border-t border-foreground/10 px-4 pb-2">
        {pickedItems.length ? <ul className="rows">{pickedItems.map((item) => { const bought = list.bought.includes(item.id); return <li key={item.id}>
          <label className="flex min-h-12 cursor-pointer items-center gap-3 text-sm"><input type="checkbox" checked={bought} onChange={() => toggleBought(item.id)} className="h-5 w-5 rounded-sm accent-[var(--foreground)]" /><span className={bought ? "text-muted-foreground line-through" : "font-medium"}>{item.name}</span></label>
        </li>; })}</ul> : <p className="py-4 text-sm text-muted-foreground">아래 목록에서 + 를 누르면 여기에 모여요. 매장에서 산 것만 체크하면 돼요.</p>}
      </div>}
    </section>
    <div className="sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-10 -mx-5 mt-6 border-b border-foreground/10 bg-background/95 px-5 py-2.5 backdrop-blur-xl"><div className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">{SHOPPING_CATEGORIES.map((c) => <Chip key={c.id} selected={c.id === tab} onClick={() => setTab(c.id)} className="min-h-10 shrink-0">{c.title}</Chip>)}</div></div>
    <div className="mt-4">
      {category.note && <div className="mb-2"><SourcedNote line={category.note} /></div>}
      <div className="rows">{category.items.map((item) => <ItemCard key={item.id} item={item} picked={list.picked.includes(item.id)} onToggle={() => togglePick(item.id)} />)}</div>
      {category.bottom && <div className="mt-2"><SourcedNote line={category.bottom} /></div>}
    </div>
    <section className="mt-10 border-t-[3px] border-foreground">
      <button type="button" aria-expanded={tipsOpen} onClick={() => setTipsOpen((v) => !v)} className="flex min-h-14 w-full items-center justify-between text-left text-heading">살 때 알아 두면 좋은 것<ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${tipsOpen ? "rotate-180" : ""}`} /></button>
      {tipsOpen && <div className="space-y-4 pb-2">{SHOPPING_TIPS.map((tip) => <SourcedNote key={tip.text} line={tip} />)}</div>}
    </section>
    <p className="mt-8 pb-4 text-xs leading-relaxed text-muted-foreground">{SHOPPING_FOOTNOTE}</p>
  </div>;
}
