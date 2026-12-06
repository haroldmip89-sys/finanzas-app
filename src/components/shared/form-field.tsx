import type { ReactNode } from "react";

import { InfoTip } from "@/components/shared/info-tip";
import { Label } from "@/components/ui/label";

type FormFieldProps = {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  /** Explanation opened from an info icon next to the label (a bubble, not text in the form). */
  info?: string;
  children: ReactNode;
};

export function FormField({ label, htmlFor, error, hint, info, children }: FormFieldProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1">
        <Label htmlFor={htmlFor}>{label}</Label>
        {info && <InfoTip label={`Más información sobre ${label}`} text={info} />}
      </div>
      {children}
      {hint && !error && (
        <p className="text-[13px] text-muted-foreground">{hint}</p>
      )}
      {error && (
        <p role="alert" className="text-[13px] font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
