import { PiggyBank, ShieldCheck, Target, Wallet, type LucideIcon } from "lucide-react";

import { LANDING_FEATURES, LANDING_TEXTS } from "../constants/landing";

const ICONS: Record<(typeof LANDING_FEATURES)[number]["id"], LucideIcon> = {
  available: Wallet,
  mindful: ShieldCheck,
  budgets: Target,
  goals: PiggyBank,
};

/** What the app does, in short blocks. */
export function LandingFeatures() {
  return (
    <section aria-labelledby="landing-features-title" className="fx-scroll-reveal mx-auto max-w-5xl px-4 py-10">
      <h2 id="landing-features-title" className="mb-6 text-center text-xl font-bold md:text-2xl">
        {LANDING_TEXTS.featuresTitle}
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {LANDING_FEATURES.map((feature) => {
          const Icon = ICONS[feature.id];
          return (
            <li key={feature.id} className="min-w-0 space-y-2 rounded-2xl border border-border bg-card p-4 text-card-foreground">
              <span className="flex size-11 items-center justify-center rounded-[14px] bg-primary/12 text-primary dark:bg-primary/15">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <h3 className="text-[15px] font-semibold">{feature.title}</h3>
              <p className="text-[13px] text-muted-foreground">{feature.description}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
