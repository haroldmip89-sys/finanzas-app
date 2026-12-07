import Image from "next/image";

import { cn } from "@/lib/utils";

/** Proportions of `public/brand/yupi-letras.svg` (its viewBox is 850 x 380). */
const WORDMARK_RATIO = 850 / 380;

type YupiWordmarkProps = {
  /** Height in pixels; the width follows the proportions of the lettering. */
  height?: number;
  className?: string;
};

/** The "Yupi!" lettering with its violet glow. Decorative: the link around it gives the name. */
export function YupiWordmark({ height = 32, className }: YupiWordmarkProps) {
  return (
    <Image
      src="/brand/yupi-letras.svg"
      alt=""
      width={Math.round(height * WORDMARK_RATIO)}
      height={height}
      // An SVG needs no optimisation: it is served as it is.
      unoptimized
      className={cn(
        "shrink-0 drop-shadow-[0_2px_6px_color-mix(in_oklab,var(--primary)_55%,transparent)]",
        className,
      )}
      style={{ height, width: "auto" }}
    />
  );
}
