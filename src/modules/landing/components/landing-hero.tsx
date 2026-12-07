import Image from "next/image";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { LANDING_TEXTS } from "../constants/landing";

/** First impression: the 3D Yupi, what the app does and the two ways in. */
export function LandingHero() {
  return (
    <section
      aria-labelledby="landing-title"
      className="relative overflow-hidden bg-gradient-to-b from-primary/15 via-primary/5 to-background"
    >
      <div className="mx-auto grid max-w-5xl items-center gap-8 px-4 pt-14 pb-10 md:grid-cols-2 md:gap-12 md:pt-20 md:pb-16">
        <div className="space-y-5 text-center md:text-left">
          <h1
            id="landing-title"
            className="font-display text-4xl leading-[1.1] font-bold tracking-[-0.01em] text-balance sm:text-5xl"
          >
            <span className="text-success">{LANDING_TEXTS.heroTitleHighlight}</span>{" "}
            {LANDING_TEXTS.heroTitleRest}
          </h1>
          <p className="mx-auto max-w-md text-base text-muted-foreground md:mx-0 md:text-lg">
            {LANDING_TEXTS.heroDescription}
          </p>
          <div className="mx-auto flex w-full max-w-xs flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center md:justify-start">
            <Link href="/sign-up" className={cn(buttonVariants({ size: "lg" }), "fx-shine")}>
              {LANDING_TEXTS.signUp}
            </Link>
            <Link href="/sign-in" className={buttonVariants({ variant: "outline", size: "lg" })}>
              {LANDING_TEXTS.signIn}
            </Link>
          </div>
          <p className="mx-auto max-w-xs text-xs text-muted-foreground sm:max-w-none md:mx-0">
            {LANDING_TEXTS.consentBefore}{" "}
            <Link href="/privacy" className="font-semibold underline underline-offset-2 hover:text-foreground">
              {LANDING_TEXTS.consentPrivacy}
            </Link>{" "}
            {LANDING_TEXTS.consentJoin}{" "}
            <Link href="/terms" className="font-semibold underline underline-offset-2 hover:text-foreground">
              {LANDING_TEXTS.consentTerms}
            </Link>
            .
          </p>
        </div>

        <div className="order-first flex justify-center md:order-last">
          <Image
            src="/brand/yupi-hero.png"
            alt={LANDING_TEXTS.heroImageAlt}
            width={1024}
            height={1024}
            priority
            sizes="(min-width: 768px) 420px, 220px"
            className="fx-pulse fx-glow h-auto w-[220px] md:w-[420px]"
          />
        </div>
      </div>
    </section>
  );
}
