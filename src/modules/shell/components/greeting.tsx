"use client";

import { useUser } from "@clerk/nextjs";
import Link from "next/link";

import { cn } from "@/lib/utils";

import { GREETING_LINK_LABEL, GREETING_WORD } from "../constants/greeting";

/** "Hola" and the user's first name in the mobile top bar and under the lettering of the sidebar; links to the dashboard. */
export function Greeting({ className }: { className?: string }) {
  const { user } = useUser();
  const firstName = user?.firstName?.trim();

  return (
    <Link
      href="/dashboard"
      aria-label={firstName ? `${GREETING_WORD}, ${firstName}. ${GREETING_LINK_LABEL}` : GREETING_LINK_LABEL}
      className={cn(
        "flex min-w-0 items-center rounded-xl leading-tight text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <span className="flex min-w-0 flex-col justify-center">
        {firstName ? (
          <>
            <span className="text-xs font-medium text-muted-foreground">{GREETING_WORD}</span>
            <span className="truncate text-[17px] font-bold">{firstName}</span>
          </>
        ) : (
          <span className="text-[17px] font-bold">{GREETING_WORD}</span>
        )}
      </span>
    </Link>
  );
}
