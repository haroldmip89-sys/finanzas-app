"use client";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorMessage } from "@/components/shared/error-message";
import { PageHeader } from "@/components/shared/page-header";
import { PigAccordion } from "@/components/shared/pig-accordion";
import { Skeleton } from "@/components/ui/skeleton";

import { GLOSSARY_TEXTS } from "../constants/glossary";
import { useGlossary } from "../hooks/use-glossary";

/** What every word of Yupi! means, one open at a time. */
export function GlossaryPage() {
  const glossary = useGlossary();

  return (
    <div className="space-y-6">
      <PageHeader pose="thinking" title={GLOSSARY_TEXTS.title} description={GLOSSARY_TEXTS.description} />

      {glossary.isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-14 rounded-2xl" />
          ))}
        </div>
      ) : glossary.loadError ? (
        <ErrorMessage message={glossary.loadError} onRetry={glossary.reload} />
      ) : glossary.items.length === 0 ? (
        <EmptyState title={GLOSSARY_TEXTS.emptyTitle} description={GLOSSARY_TEXTS.emptyDescription} />
      ) : (
        <PigAccordion
          label={GLOSSARY_TEXTS.listLabel}
          items={glossary.items.map((item) => ({ id: item.id, title: item.term, body: item.definition, pose: item.pose }))}
        />
      )}
    </div>
  );
}
