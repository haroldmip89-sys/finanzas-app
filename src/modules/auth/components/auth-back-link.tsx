"use client";

import { ClerkLoaded, useAuth } from "@clerk/nextjs";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { AUTH_BACK_LABEL } from "../constants/auth-texts";

/**
 * "Volver al inicio" under the sign-in and sign-up forms. It shows up together
 * with the form: not while Clerk is still loading (the card is empty then, and
 * the page drawn on the server has no form yet) and not once the person is
 * signed in (the form disappears while the app opens).
 */
export function AuthBackLink() {
  const { isSignedIn } = useAuth();

  if (isSignedIn) return null;

  return (
    <ClerkLoaded>
      <Link
        href="/"
        className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {AUTH_BACK_LABEL}
      </Link>
    </ClerkLoaded>
  );
}
