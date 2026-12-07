import type { ReactNode } from "react";

import { Mascot } from "./mascot";

/** Size (px) of the sleeping mascot of an empty state. */
const EMPTY_MASCOT_SIZE = 96;

type EmptyStateProps = {
  title: string;
  description?: string;
  action?: ReactNode;
};

/** "Nothing here yet": Yupi sleeps over the message. */
export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-input px-6 py-10 text-center">
      <Mascot pose="sleeping" size={EMPTY_MASCOT_SIZE} />
      <div className="space-y-1">
        <p className="text-[17px] font-semibold">{title}</p>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}
