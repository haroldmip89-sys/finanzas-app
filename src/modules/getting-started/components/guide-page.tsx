"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { ErrorMessage } from "@/components/shared/error-message";
import { Mascot } from "@/components/shared/mascot";
import { PageHeader } from "@/components/shared/page-header";
import { ProgressBar } from "@/components/shared/progress-bar";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import { GUIDE_TEXTS, progressLabel } from "../constants/guide";
import type { GuideProgress } from "../get-started-progress";
import { useGetStarted } from "../hooks/use-get-started";
import { showGuideCardAgain } from "../hooks/use-guide-dismissed";
import { useOptionalChecks } from "../hooks/use-optional-checks";
import { stepsOf, type GuideGroup } from "../steps";
import { GuideStepItem } from "./guide-step-item";

type OptionalChecks = ReturnType<typeof useOptionalChecks>;

function StepGroup({
  group,
  progress,
  checks,
}: {
  group: GuideGroup;
  progress: GuideProgress;
  checks: OptionalChecks;
}) {
  return (
    <section aria-labelledby={`guide-${group}`} className="space-y-3">
      <h2 id={`guide-${group}`} className="text-[17px] font-semibold">
        {GUIDE_TEXTS.groups[group]}
      </h2>
      <ol className="space-y-3">
        {stepsOf(group).map((step) => (
          <GuideStepItem
            key={step.id}
            step={step}
            // An optional step is done when the person says so; it never counts for the progress.
            status={step.group === "optional" && checks.isChecked(step.id) ? "done" : progress.statuses[step.id]}
            onToggleDone={step.group === "optional" ? () => checks.toggle(step.id) : undefined}
          />
        ))}
      </ol>
    </section>
  );
}

/** The order to start with Yupi!, a few lines at a time. */
export function GuidePage() {
  const guide = useGetStarted();
  const [showOptional, setShowOptional] = useState(false);
  const checks = useOptionalChecks();

  // Opening the guide brings back the "Empieza aquí" card of Inicio if it was hidden.
  useEffect(() => {
    showGuideCardAgain();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader pose="rich" title={GUIDE_TEXTS.title} description={GUIDE_TEXTS.description} />

      {guide.isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-[72px] rounded-2xl" />
          ))}
        </div>
      ) : guide.loadError || !guide.progress ? (
        <ErrorMessage message={guide.loadError ?? GUIDE_TEXTS.loadError} onRetry={guide.reload} />
      ) : (
        <>
          {guide.progress.complete ? (
            <section
              aria-label={GUIDE_TEXTS.allDoneTitle}
              className="flex items-center gap-4 rounded-3xl border border-border bg-card p-4 text-card-foreground"
            >
              <Mascot pose="cool" size={72} label={GUIDE_TEXTS.mascotLabel} />
              <div className="min-w-0 space-y-1">
                <h2 className="text-[17px] font-semibold">{GUIDE_TEXTS.allDoneTitle}</h2>
                <p className="text-sm text-muted-foreground">{GUIDE_TEXTS.allDoneText}</p>
              </div>
            </section>
          ) : (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-muted-foreground">
                {progressLabel(guide.progress.doneCount, guide.progress.total)}
              </p>
              <ProgressBar
                value={(guide.progress.doneCount / guide.progress.total) * 100}
                label={progressLabel(guide.progress.doneCount, guide.progress.total)}
              />
            </div>
          )}

          <StepGroup group="essential" progress={guide.progress} checks={checks} />
          <StepGroup group="daily" progress={guide.progress} checks={checks} />

          <div className="space-y-3">
            <button
              type="button"
              aria-expanded={showOptional}
              aria-controls="guide-optional-steps"
              onClick={() => setShowOptional((v) => !v)}
              className="flex min-h-11 items-center gap-1.5 rounded-xl text-[15px] font-semibold text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {showOptional ? GUIDE_TEXTS.hideOptional : GUIDE_TEXTS.showOptional}
              <ChevronDown
                aria-hidden="true"
                className={cn("size-4 transition-transform motion-reduce:transition-none", showOptional && "rotate-180")}
              />
            </button>
            {showOptional && (
              <div id="guide-optional-steps">
                <StepGroup group="optional" progress={guide.progress} checks={checks} />
              </div>
            )}
          </div>

          <Link href="/faq" className={buttonVariants({ variant: "outline", className: "w-full sm:w-auto" })}>
            {GUIDE_TEXTS.faqLink}
          </Link>
        </>
      )}
    </div>
  );
}
