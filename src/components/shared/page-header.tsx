import type { ReactNode } from "react";

import { Mascot, type MascotPose } from "./mascot";

/** Size (px) of the small decorative mascot next to a page title. */
const HEADER_MASCOT_SIZE = 32;

type PageHeaderProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  /** Small decorative mascot to the left of the title; shown from 640 px up. */
  pose?: MascotPose;
};

export function PageHeader({ title, description, action, pose }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        {pose && <Mascot pose={pose} size={HEADER_MASCOT_SIZE} className="mt-1 hidden sm:block" />}
        <div className="min-w-0 space-y-1">
          <h1 className="text-2xl leading-8 font-bold tracking-[-0.01em] md:text-[28px] md:leading-9">{title}</h1>
          {description && (
            <p className="text-[15px] text-muted-foreground">{description}</p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}
