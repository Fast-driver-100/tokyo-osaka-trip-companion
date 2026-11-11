import { LINKS } from "@/config/links";
import { trackEvent } from "@/lib/track";
import { Button } from "@/components/ui/button";

export function ConfiguredLink({ name, label, affiliate = false, className = "" }: { name: keyof typeof LINKS; label: string; affiliate?: boolean; className?: string }) {
  const url = LINKS[name];
  const content = <>{affiliate && <span className="rounded-full bg-secondary px-2 text-[10px] text-muted-foreground">제휴</span>}{url ? label : "링크 준비 중"}</>;
  return url ? <Button asChild variant="outline" className={className}><a href={url} target="_blank" rel={affiliate ? "sponsored noopener noreferrer" : "noopener noreferrer"} onClick={() => trackEvent("link_click", { link_name: name })}>{content}</a></Button> : <Button disabled variant="outline" className={className}>{content}</Button>;
}