import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";

import { GuidePage } from "@/modules/getting-started/components/guide-page";

export const metadata: Metadata = { title: "Primeros pasos" };

export default async function Page() {
  await auth.protect();
  return <GuidePage />;
}
