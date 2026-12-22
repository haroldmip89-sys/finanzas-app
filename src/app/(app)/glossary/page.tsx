import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";

import { GlossaryPage } from "@/modules/glossary/components/glossary-page";

export const metadata: Metadata = { title: "Glosario" };

export default async function Page() {
  await auth.protect();
  return <GlossaryPage />;
}
