import { Copyright } from "lucide-react";

import { ThemeToggle } from "@/components/shared/theme-toggle";

import { LANDING_TEXTS } from "../constants/landing";
import { LandingFeatures } from "./landing-features";
import { LandingHero } from "./landing-hero";
import { LandingExamples } from "./landing-examples";

/** Public page for someone who is not signed in: what Yupi! is and how to start. */
export function LandingPage() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>
      <main>
        <LandingHero />
        <LandingExamples />
        <LandingFeatures />
      </main>
      <footer className="flex items-center justify-center gap-1.5 px-4 pt-6 pb-10 text-[13px] text-muted-foreground">
        <Copyright aria-hidden="true" className="size-3.5" />
        <span className="sr-only">{LANDING_TEXTS.footerCopyright}</span>
        {LANDING_TEXTS.footer}
      </footer>
    </div>
  );
}
