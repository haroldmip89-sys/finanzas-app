import Image from "next/image";

import { POWERED_BY_LOGO_SIZE, POWERED_BY_TEXTS } from "../constants/powered-by";

/**
 * "Powered by Claude Code" at the end of Ajustes. The logo has black letters and no
 * background, so it carries a halo in the colour of the text of the theme: white on
 * the dark theme (the letters would disappear otherwise) and a soft dark one on the
 * light theme.
 */
export function PoweredBySection() {
  return (
    <section aria-label={POWERED_BY_TEXTS.label} className="flex flex-col items-center pt-2 pb-4">
      <Image
        src="/brand/claude-logo.png"
        alt={POWERED_BY_TEXTS.logoAlt}
        width={POWERED_BY_LOGO_SIZE}
        height={POWERED_BY_LOGO_SIZE}
        className="-my-10 h-auto w-[150px] [filter:drop-shadow(0_1px_1px_color-mix(in_oklab,var(--foreground)_35%,transparent))] dark:[filter:drop-shadow(0_0_1px_var(--foreground))_drop-shadow(0_0_1px_var(--foreground))_drop-shadow(0_0_4px_var(--foreground))]"
      />
      <p className="text-[10px] font-semibold tracking-[0.22em] text-muted-foreground uppercase">
        {POWERED_BY_TEXTS.caption}
      </p>
    </section>
  );
}
