import { Copyright } from "lucide-react";
import Link from "next/link";

import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { DELETE_ACCOUNT_TEXTS } from "@/modules/account-deletion/constants/account-deletion";

import { LEGAL_TEXTS } from "@/modules/legal/constants/legal";

import { LANDING_TEXTS } from "../constants/landing";
import { LandingFeatures } from "./landing-features";
import { LandingHero } from "./landing-hero";
import { LandingExamples } from "./landing-examples";

/** Public page for someone who is not signed in: what Yupi! is and how to start. */
export function LandingPage({ accountDeleted = false }: { accountDeleted?: boolean }) {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>
      {accountDeleted && (
        <div className="mx-auto max-w-xl px-4 pt-16">
          <Alert role="status">
            <AlertDescription>{DELETE_ACCOUNT_TEXTS.deletedNotice}</AlertDescription>
          </Alert>
        </div>
      )}
      <main>
        <LandingHero />
        <LandingExamples />
        <LandingFeatures />
      </main>
      <footer className="flex flex-col items-center gap-2 px-4 pt-6 pb-10 text-[13px] text-muted-foreground">
        <nav aria-label={LEGAL_TEXTS.footerNavLabel} className="flex flex-wrap justify-center gap-x-4">
          <Link
            href="/privacy"
            className="inline-flex min-h-11 items-center rounded-lg font-semibold underline-offset-2 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            {LEGAL_TEXTS.privacyLink}
          </Link>
          <Link
            href="/terms"
            className="inline-flex min-h-11 items-center rounded-lg font-semibold underline-offset-2 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            {LEGAL_TEXTS.termsLink}
          </Link>
        </nav>
        <p className="flex items-center gap-1.5">
          <Copyright aria-hidden="true" className="size-3.5" />
          <span className="sr-only">{LANDING_TEXTS.footerCopyright}</span>
          {LANDING_TEXTS.footer}
        </p>
      </footer>
    </div>
  );
}
