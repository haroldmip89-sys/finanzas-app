"use client";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorMessage } from "@/components/shared/error-message";
import { PageHeader } from "@/components/shared/page-header";
import { PigAccordion } from "@/components/shared/pig-accordion";
import { Skeleton } from "@/components/ui/skeleton";

import { FAQ_TEXTS } from "../constants/faq";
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
        <PigAccordion
          label={FAQ_TEXTS.listLabel}
          items={faq.items.map((item) => ({ id: item.id, title: item.question, body: item.answer, pose: item.pose }))}
        />
      )}
    </div>
  );
}
