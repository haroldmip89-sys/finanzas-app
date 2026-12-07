"use client";

import { ChevronDown, Circle, CircleCheck } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { GUIDE_TEXTS } from "../constants/guide";
import type { GuideStatus } from "../get-started-progress";
import type { GuideStep } from "../steps";

type GuideStepItemProps = {
  step: GuideStep;
  status: GuideStatus;
  /** Given only for the optional steps: the person marks them done by hand. */
  onToggleDone?: () => void;
};

/** One step: its title and one line; a tap opens two lines more and the button to its screen. */
export function GuideStepItem({ step, status, onToggleDone }: GuideStepItemProps) {
  const [open, setOpen] = useState(false);
  const detailId = useId();
  const done = status === "done";

  return (
    <li className="min-w-0 rounded-2xl border border-border bg-card text-card-foreground">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={detailId}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-14 w-full items-center gap-3 rounded-2xl p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {done ? (
          <CircleCheck aria-hidden="true" className="size-6 shrink-0 text-success" />
        ) : (
          <Circle aria-hidden="true" className="size-6 shrink-0 text-muted-foreground" />
        )}
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold">{step.title}</span>
          <span className="block text-[13px] text-muted-foreground">{step.summary}</span>
        </span>
        {done && <Badge variant="secondary">{GUIDE_TEXTS.done}</Badge>}
        <ChevronDown
          aria-hidden="true"
          className={cn("size-5 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none", open && "rotate-180")}
        />
      </button>

      {open && (
        <div id={detailId} className="space-y-3 px-4 pb-4 pl-[3.25rem]">
          <p className="text-sm text-muted-foreground">{step.detail}</p>
          <div className="flex flex-wrap gap-2">
            <Link href={step.href} className={buttonVariants({ variant: "outline" })}>
              {step.action}
            </Link>
            {onToggleDone && (
              <Button type="button" variant="ghost" onClick={onToggleDone}>
                {done ? GUIDE_TEXTS.unmarkDone : GUIDE_TEXTS.markDone}
              </Button>
            )}
          </div>
        </div>
      )}
    </li>
  );
}
