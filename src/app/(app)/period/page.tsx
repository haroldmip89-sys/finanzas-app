import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";

import { PeriodPage } from "@/modules/period/components/period-page";

export const metadata: Metadata = { title: "Período del balance" };

export default async function Page() {
  await auth.protect();
  return <PeriodPage />;
}
