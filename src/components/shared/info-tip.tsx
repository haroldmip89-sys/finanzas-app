import { Info } from "lucide-react";
import type { ReactNode } from "react";

import { Popover, PopoverContent, PopoverDescription, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

import { Mascot } from "./mascot";

/** Size (px) of the thinking mascot inside the bubble. */
const TIP_MASCOT_SIZE = 40;

type InfoTipProps = {
  /** Accessible name of the trigger, e.g. "Más información sobre Estimado". */
  label: string;
  /** The explanation shown in the floating bubble. */
  text: string;
  /** Replaces the default info icon (e.g. an icon with a visible label). */
  children?: ReactNode;
  className?: string;
};

/**
 * An info icon that opens a small floating bubble on click (not on hover) and
 * closes with another click, a click outside or Escape. It floats over the
 * content, so it never pushes the rest of the layout down.
 */
export function InfoTip({ label, text, children, className }: InfoTipProps) {
  return (
    <Popover>
      <PopoverTrigger
        aria-label={children ? undefined : label}
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
          children ? "gap-1" : "size-6",
          className,
        )}
      >
        {children ?? <Info aria-hidden="true" className="size-4" />}
      </PopoverTrigger>
      <PopoverContent side="bottom" align="start" className="w-64 max-w-[calc(100vw-2rem)] p-3">
        <div className="flex items-start gap-2">
          <Mascot pose="thinking" size={TIP_MASCOT_SIZE} />
          <PopoverDescription className="text-xs leading-relaxed">{text}</PopoverDescription>
        </div>
      </PopoverContent>
    </Popover>
  );
}
