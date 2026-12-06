import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";

import { GoalsPage } from "@/modules/goals/components/goals-page";

export const metadata: Metadata = { title: "Metas" };

export default async function Page() {
  await auth.protect();
  return <GoalsPage />;
}
