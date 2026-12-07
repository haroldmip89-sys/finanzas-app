import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

import { HOME_PATH } from "@/lib/routes";
import { LandingPage } from "@/modules/landing/components/landing-page";

export default async function Home() {
  const { isAuthenticated } = await auth();
  if (isAuthenticated) redirect(HOME_PATH);

  return <LandingPage />;
}
