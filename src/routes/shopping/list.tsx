import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, ChevronDown, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SourceBadge, SourcedNote } from "@/components/SourceBadge";
import { ALL_SHOPPING_ITEMS, SHOPPING_CATEGORIES, SHOPPING_FOOTNOTE, SHOPPING_TIPS, type ShoppingItem } from "@/data/osakaShopping";
import { isStringArray, readStorage, writeStorage } from "@/lib/storage";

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
  return <article className="rounded-3xl border border-border/60 bg-card p-4 shadow-soft">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0"><h3 className="font-bold leading-tight">{item.name}</h3><p className="mt-0.5 text-xs text-muted-foreground">{item.nameJa}</p></div>
      <Button size="sm" variant={picked ? "default" : "outline"} aria-pressed={picked} onClick={onToggle} className="shrink-0 rounded-full">{picked ? <Check /> : <Plus />}담기</Button>
    </div>
    <div className="mt-2"><SourceBadge type={item.sourceType} /></div>
    <p className="mt-2 text-sm leading-snug">{item.reason}</p>
    {item.caution && <p className="mt-1.5 text-sm text-muted-foreground">{item.caution}</p>}
    {item.tip && <div className="mt-3"><SourcedNote line={item.tip} /></div>}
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

  return <div className="px-5 pt-5">
    <div className="flex items-center justify-between">
      <Button asChild variant="ghost" size="sm" className="-ml-2"><Link to="/briefing/$id" params={{ id: "osaka" }}><ArrowLeft />브리핑</Link></Button>
      <Button asChild variant="link" size="sm"><Link to="/shopping/must-know">🧾 꼭 알아야 할 것</Link></Button>
    </div>
    <h1 className="mt-3 text-2xl font-bold">쇼핑 리스트</h1>
    <p className="mt-1 text-sm text-muted-foreground">유튜버들이 공통으로 추천한 것만 골랐어요</p>
    <Button variant="outline" disabled={!ready} aria-expanded={showChecklist} onClick={() => setShowChecklist((v) => !v)} className="mt-4 h-11 w-full justify-between rounded-2xl">내가 담은 것 ({pickedItems.length})<ChevronDown className={showChecklist ? "rotate-180" : ""} /></Button>
    {showChecklist && <section className="mt-3 rounded-3xl border border-border bg-card p-4">
      {pickedItems.length ? <ul className="space-y-2">{pickedItems.map((item) => { const bought = list.bought.includes(item.id); return <li key={item.id}>
        <label className="flex cursor-pointer items-center gap-3 text-sm"><input type="checkbox" checked={bought} onChange={() => toggleBought(item.id)} className="h-4 w-4 accent-primary" /><span className={bought ? "text-muted-foreground line-through" : ""}>{item.name}</span><span className="ml-auto text-xs text-muted-foreground">샀어요</span></label>
      </li>; })}</ul> : <p className="text-sm text-muted-foreground">아직 담은 게 없어요. 아래에서 "담기"를 눌러보세요.</p>}
    </section>}
    <div className="-mx-5 mt-5 flex gap-2 overflow-x-auto px-5 pb-1">{SHOPPING_CATEGORIES.map((c) => <Button key={c.id} size="sm" variant={c.id === tab ? "default" : "outline"} aria-pressed={c.id === tab} onClick={() => setTab(c.id)} className="shrink-0 rounded-full">{c.title}</Button>)}</div>
    <div className="mt-4 space-y-3">
      {category.note && <SourcedNote line={category.note} />}
      {category.items.map((item) => <ItemCard key={item.id} item={item} picked={list.picked.includes(item.id)} onToggle={() => togglePick(item.id)} />)}
      {category.bottom && <SourcedNote line={category.bottom} />}
    </div>
    <section className="mt-8 border-t border-border pt-3">
      <Button variant="ghost" aria-expanded={tipsOpen} onClick={() => setTipsOpen((v) => !v)} className="h-auto w-full justify-between px-0 py-2 text-lg font-bold hover:bg-transparent">쇼핑 꿀팁<ChevronDown className={tipsOpen ? "rotate-180" : ""} /></Button>
      {tipsOpen && <div className="mt-2 space-y-2">{SHOPPING_TIPS.map((tip) => <SourcedNote key={tip.text} line={tip} />)}</div>}
    </section>
    <p className="mt-6 pb-4 text-xs text-muted-foreground">{SHOPPING_FOOTNOTE}</p>
  </div>;
}
