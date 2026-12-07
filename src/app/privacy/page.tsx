import type { Metadata } from "next";

import { CONTACT_EMAIL } from "@/lib/site";
import { LEGAL_TEXTS, PRIVACY } from "@/modules/legal/constants/legal";
import { LegalPage } from "@/modules/legal/components/legal-page";

export const metadata: Metadata = { title: PRIVACY.title };

// Public page: it needs no session, so Google can read it.
export default function Page() {
  return (
    <LegalPage
      document={PRIVACY}
      contactEmail={CONTACT_EMAIL}
      other={{ href: "/terms", label: LEGAL_TEXTS.termsLink }}
    />
  );
}
