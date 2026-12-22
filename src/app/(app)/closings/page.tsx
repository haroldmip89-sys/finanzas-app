import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";

import { ClosingsPage } from "@/modules/closings/components/closings-page";

export const metadata: Metadata = { title: "Historial de cierres" };

export default async function Page() {
  await auth.protect();
  return <ClosingsPage />;
}
