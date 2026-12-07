import Link from "next/link";

import { LEGAL_TEXTS, LEGAL_UPDATED, type LegalDocument } from "../constants/legal";

type LegalPageProps = {
  document: LegalDocument;
  /** Contact email (public). Without it the page says "el contacto del sitio". */
  contactEmail?: string;
  /** The other legal page, linked at the end. */
  other: { href: string; label: string };
};

/** A public page with a legal text: title, date, numbered sections and a link to the other one. */
export function LegalPage({ document, contactEmail, other }: LegalPageProps) {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <main className="mx-auto w-full max-w-2xl min-w-0 space-y-8 px-4 py-10">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-xl text-sm font-semibold text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {LEGAL_TEXTS.backHome}
        </Link>

        <header className="space-y-2">
          <h1 className="text-[28px] leading-9 font-bold tracking-[-0.01em]">{document.title}</h1>
          <p className="text-sm text-muted-foreground">
            {LEGAL_TEXTS.updatedPrefix} {LEGAL_UPDATED}
          </p>
          <p className="text-[15px]">{document.intro}</p>
        </header>

        {document.sections.map((section) => (
          <section key={section.id} aria-labelledby={`legal-${section.id}`} className="space-y-2">
            <h2 id={`legal-${section.id}`} className="text-[17px] font-semibold">
              {section.title}
            </h2>
            {section.paragraphs.map((text) => (
              <p key={text} className="text-[15px] leading-relaxed break-words text-muted-foreground">
                {text}
              </p>
            ))}
            {section.withContact && (
              <p className="text-[15px] break-words">
                {contactEmail ? (
                  <>
                    {LEGAL_TEXTS.contactWithEmail}{" "}
                    <a
                      href={`mailto:${contactEmail}`}
                      className="font-semibold text-primary underline-offset-2 hover:underline"
                    >
                      {contactEmail}
                    </a>
                    .
                  </>
                ) : (
                  LEGAL_TEXTS.contactWithoutEmail
                )}
              </p>
            )}
          </section>
        ))}

        <p className="border-t border-border pt-6 text-sm text-muted-foreground">
          {LEGAL_TEXTS.otherPrefix}{" "}
          <Link href={other.href} className="font-semibold text-primary underline-offset-2 hover:underline">
            {other.label}
          </Link>
          .
        </p>
      </main>
    </div>
  );
}
