import { Info } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { formatPen } from "@/lib/money";

import { LANDING_PREVIEW_EXAMPLE, LANDING_TEXTS } from "../constants/landing";

/** A static copy of the "Dinero disponible" card with example figures, to show what the app gives. */
export function LandingPreview() {
  return (
    <section aria-labelledby="landing-preview-title" className="mx-auto max-w-5xl px-4 py-10">
      <h2 id="landing-preview-title" className="mb-4 text-center text-xl font-bold md:text-2xl">
        {LANDING_TEXTS.previewTitle}
      </h2>
      <div className="mx-auto max-w-md rounded-3xl border border-border bg-card p-5 text-card-foreground shadow-lg shadow-primary/10">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <p className="mr-auto text-[15px] font-semibold text-muted-foreground">
            {LANDING_TEXTS.previewLabel}
          </p>
          <span className="inline-flex h-6 items-center gap-1 rounded-full border border-dashed border-info px-2.5 text-xs font-semibold text-info">
            <Info aria-hidden="true" className="size-3.5" />
            {LANDING_TEXTS.previewEstimate}
          </span>
          <Badge variant="secondary">{LANDING_TEXTS.previewExampleBadge}</Badge>
        </div>
        <p className="mt-2 text-[40px] leading-[44px] font-extrabold tracking-tight">
          {formatPen(LANDING_PREVIEW_EXAMPLE.availableCents)}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {LANDING_TEXTS.previewUnassigned}{" "}
          <span className="font-semibold text-foreground">{formatPen(LANDING_PREVIEW_EXAMPLE.unassignedCents)}</span>
        </p>
      </div>
    </section>
  );
}
