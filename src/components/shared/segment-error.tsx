"use client";

import { ErrorMessage } from "@/components/shared/error-message";

const SEGMENT_ERROR_MESSAGE = "No se pudo cargar la página. Inténtalo de nuevo.";

/** What every section of the app shows when it fails to load (its `error.tsx`). */
export function SegmentError({ reset }: { error: Error; reset: () => void }) {
  return <ErrorMessage message={SEGMENT_ERROR_MESSAGE} onRetry={reset} />;
}
