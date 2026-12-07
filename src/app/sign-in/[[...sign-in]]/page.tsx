import type { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { HOME_PATH } from "@/lib/routes";
import { AuthSplitLayout } from "@/modules/auth/components/auth-split-layout";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default async function SignInPage() {
  // Someone already signed in who comes back to this page (with the back button) goes straight
  // to the app. The redirect replaces this entry of the history instead of adding another one,
  // so the back button keeps going back and never gets trapped between the two pages.
  const { isAuthenticated } = await auth();
  if (isAuthenticated) redirect(HOME_PATH);

  return (
    <AuthSplitLayout>
      <Suspense>
        <SignIn />
      </Suspense>
    </AuthSplitLayout>
  );
}
