"use client";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorMessage } from "@/components/shared/error-message";
import { Mascot } from "@/components/shared/mascot";
import { PageHeader } from "@/components/shared/page-header";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";

import { FAQ_MASCOT_SIZE, FAQ_TEXTS } from "../constants/faq";
import { useFaq } from "../hooks/use-faq";

/** Questions and answers about how Yupi! works, one open at a time. */
export function FaqPage() {
  const faq = useFaq();

  return (
    <div className="space-y-6">
      <PageHeader pose="cool" title={FAQ_TEXTS.title} description={FAQ_TEXTS.description} />

      {faq.isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-14 rounded-2xl" />
          ))}
        </div>
      ) : faq.loadError ? (
        <ErrorMessage message={faq.loadError} onRetry={faq.reload} />
      ) : faq.items.length === 0 ? (
        <EmptyState title={FAQ_TEXTS.emptyTitle} description={FAQ_TEXTS.emptyDescription} />
      ) : (
        <Accordion
          aria-label={FAQ_TEXTS.listLabel}
          className="rounded-2xl border border-border bg-card px-4 text-card-foreground"
        >
          {faq.items.map((item) => (
            <AccordionItem key={item.id} value={item.id}>
              <AccordionTrigger className="min-h-14 items-center gap-3 py-3 text-[15px] font-semibold hover:no-underline">
                <Mascot pose={item.pose} size={FAQ_MASCOT_SIZE} animated />
                <span className="min-w-0 flex-1">{item.question}</span>
              </AccordionTrigger>
              <AccordionContent className="pl-11 text-[15px] text-muted-foreground">{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </div>
  );
}
