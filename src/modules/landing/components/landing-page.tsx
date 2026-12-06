import { ThemeToggle } from "@/components/shared/theme-toggle";

import { LANDING_TEXTS } from "../constants/landing";
import { LandingFeatures } from "./landing-features";
import { LandingHero } from "./landing-hero";
import { LandingPreview } from "./landing-preview";

/** Public page for someone who is not signed in: what Yupi! is and how to start. */
export function LandingPage() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>
      <main>
        <LandingHero />
        <LandingPreview />
        <LandingFeatures />
      </main>
      <footer className="px-4 pt-6 pb-10 text-center text-[13px] text-muted-foreground">{LANDING_TEXTS.footer}</footer>
    </div>
  );
}
