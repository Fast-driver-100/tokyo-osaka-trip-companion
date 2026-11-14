import { LINKS } from "@/config/links";
import { trackEvent } from "@/lib/track";
import type { ComponentProps, ReactNode } from "react";
import { Button } from "@/components/ui/button";

export function ConfiguredLink({ name, label, affiliate = false, className = "", variant = "outline", icon }: { name: keyof typeof LINKS; label: string; affiliate?: boolean; className?: string; variant?: ComponentProps<typeof Button>["variant"]; icon?: ReactNode }) {
  const url = LINKS[name];
  if (!url) return null;
  const content = <>{affiliate && <span className="rounded-full bg-secondary px-2 text-[10px] text-muted-foreground">제휴</span>}{label}{icon}</>;
  return <Button asChild variant={variant} className={className}><a href={url} target="_blank" rel={affiliate ? "sponsored noopener noreferrer" : "noopener noreferrer"} onClick={() => trackEvent("link_click", { link_name: name })}>{content}</a></Button>;
}