import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

import { ACCOUNT_DELETED_QUERY } from "@/modules/account-deletion/constants/account-deletion";
import { HOME_PATH } from "@/lib/routes";
import { LandingPage } from "@/modules/landing/components/landing-page";

export default async function Home({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { isAuthenticated } = await auth();
  if (isAuthenticated) redirect(HOME_PATH);

  const params = await searchParams;
  return <LandingPage accountDeleted={params[ACCOUNT_DELETED_QUERY.key] === ACCOUNT_DELETED_QUERY.value} />;
}
