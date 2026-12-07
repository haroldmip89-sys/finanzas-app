import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";

import { FaqPage } from "@/modules/faq/components/faq-page";

export const metadata: Metadata = { title: "Preguntas frecuentes" };

export default async function Page() {
  await auth.protect();
  return <FaqPage />;
}
