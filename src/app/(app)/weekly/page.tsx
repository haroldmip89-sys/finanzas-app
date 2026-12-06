import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";

import { WeeklyPage } from "@/modules/weekly-summary/components/weekly-page";

export const metadata: Metadata = { title: "Resumen semanal" };

export default async function Page() {
  await auth.protect();
  return <WeeklyPage />;
}
