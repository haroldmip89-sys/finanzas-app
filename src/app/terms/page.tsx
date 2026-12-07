import type { Metadata } from "next";

import { CONTACT_EMAIL } from "@/lib/site";
import { LEGAL_TEXTS, TERMS } from "@/modules/legal/constants/legal";
import { LegalPage } from "@/modules/legal/components/legal-page";

export const metadata: Metadata = { title: TERMS.title };

// Public page: it needs no session, so Google can read it.
export default function Page() {
  return (
    <LegalPage
      document={TERMS}
      contactEmail={CONTACT_EMAIL}
      other={{ href: "/privacy", label: LEGAL_TEXTS.privacyLink }}
    />
  );
}
