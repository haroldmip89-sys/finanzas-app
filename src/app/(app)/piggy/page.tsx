import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";

import { PiggyPage } from "@/modules/piggy/components/piggy-page";

export const metadata: Metadata = { title: "Alcancía" };

export default async function Page() {
  await auth.protect();
  return <PiggyPage />;
}
