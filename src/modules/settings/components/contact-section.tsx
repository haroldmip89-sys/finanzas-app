import { ChevronRight, CodeXml, Mail, Phone, UserRound, type LucideIcon } from "lucide-react";

import { CONTACT_ENTRIES, CONTACT_TEXTS, type ContactChannel } from "../constants/contact";

const CONTACT_ICONS: Record<ContactChannel, LucideIcon> = {
  email: Mail,
  phone: Phone,
  linkedin: UserRound,
  github: CodeXml,
};

/** "Contacto" block in Ajustes: how to reach the author of the app. */
export function ContactSection() {
  return (
    <section aria-labelledby="contact-title" className="space-y-3">
      <div className="space-y-1">
        <h2 id="contact-title" className="text-[17px] font-semibold">
          {CONTACT_TEXTS.title}
        </h2>
        <p className="text-sm text-muted-foreground">{CONTACT_TEXTS.description}</p>
      </div>
      <ul className="grid gap-3 md:grid-cols-2">
        {CONTACT_ENTRIES.map(({ channel, label, value, href, external }) => {
          const Icon = CONTACT_ICONS[channel];

          return (
            <li key={channel} className="min-w-0">
              <a
                href={href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="flex min-h-11 items-center gap-3 rounded-2xl border border-border bg-card p-4 text-card-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-primary/12 text-primary dark:bg-primary/15">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold">{label}</span>
                  <span className="block truncate text-[13px] text-muted-foreground">{value}</span>
                </span>
                <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
