"use client";

import { useUser } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";

import { GREETING_LINK_LABEL, GREETING_PIG_SIZE, GREETING_WORD } from "../constants/greeting";

/** "Hola" and the user's first name in the mobile top bar; links to the dashboard. */
export function Greeting() {
  const { user } = useUser();
  const firstName = user?.firstName?.trim();

  return (
    <Link
      href="/dashboard"
      aria-label={firstName ? `${GREETING_WORD}, ${firstName}. ${GREETING_LINK_LABEL}` : GREETING_LINK_LABEL}
      className="flex min-w-0 items-center gap-2.5 rounded-xl leading-tight text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Image
        src="/yupi-logo.png"
        alt=""
        width={GREETING_PIG_SIZE}
        height={GREETING_PIG_SIZE}
        className="shrink-0 rounded-[10px]"
      />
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
