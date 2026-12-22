import { ThemeToggle } from "@/components/shared/theme-toggle";

import { APPEARANCE_TEXTS } from "../constants/appearance";

/** Ajustes → Apariencia: the light / dark theme button, moved here from the bars. */
export function AppearanceCard() {
  return (
    <section
      aria-labelledby="appearance-title"
      className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 text-card-foreground"
    >
      <div className="min-w-0 space-y-1">
        <h2 id="appearance-title" className="text-[17px] font-semibold">
          {APPEARANCE_TEXTS.title}
        </h2>
        <p className="text-sm text-muted-foreground">{APPEARANCE_TEXTS.description}</p>
      </div>
      <ThemeToggle />
    </section>
  );
}
