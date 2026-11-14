import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/**
 * Square toggle. Visual state is driven by aria-pressed (see the `chip` utility in styles.css).
 * Pass `order` (1-based) when the pick order matters; it is shown as a small sage marker.
 */
export function Chip({ selected, order, className, children, type = "button", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { selected: boolean; order?: number | undefined }) {
  return <button type={type} aria-pressed={selected} className={cn("chip", className)} {...props}>
    {selected && order !== undefined && <span className="chip-order"><span aria-hidden="true">{order}</span><span className="sr-only">{order}순위</span></span>}
    {children}
  </button>;
}
