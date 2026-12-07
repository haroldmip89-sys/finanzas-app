"use client";

import Link from "next/link";

import { DashboardSection } from "@/components/shared/dashboard-section";
import { Button, buttonVariants } from "@/components/ui/button";

import { GET_STARTED_CARD_TEXTS, progressLabel } from "../constants/guide";
import { useGetStarted } from "../hooks/use-get-started";
import { useGuideDismissed } from "../hooks/use-guide-dismissed";

/**
 * Inicio: "Empieza aquí" with the next step. It only shows while an essential
 * step is missing and goes away when the person finishes them or hides it.
 */
export function GetStartedCard() {
  const { progress } = useGetStarted();
  const { dismissed, dismiss } = useGuideDismissed();

  // While loading or on an error nothing is shown: a hint must never get in the way of the real figures.
  if (!progress || progress.complete || !progress.next || dismissed) return null;

  const { next } = progress;

  return (
    <DashboardSection
      title={GET_STARTED_CARD_TEXTS.title}
      aside={<span className="text-[13px] font-semibold text-muted-foreground">{progressLabel(progress.doneCount, progress.total)}</span>}
    >
      <div className="space-y-1">
        <p className="text-[13px] font-semibold text-muted-foreground">{GET_STARTED_CARD_TEXTS.next}</p>
        <p className="text-[15px] font-semibold">{next.title}</p>
        <p className="text-sm text-muted-foreground">{next.summary}</p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Link href={next.href} className={buttonVariants({ className: "fx-shine" })}>
          {next.action}
        </Link>
        <Button type="button" variant="ghost" onClick={dismiss}>
          {GET_STARTED_CARD_TEXTS.dismiss}
        </Button>
      </div>
    </DashboardSection>
  );
}
