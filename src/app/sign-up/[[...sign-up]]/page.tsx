import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { HOME_PATH } from "@/lib/routes";
import { AuthSplitLayout } from "@/modules/auth/components/auth-split-layout";

export const metadata: Metadata = { title: "Crear cuenta" };

export default async function SignUpPage() {
  // Same as the sign-in page: a signed-in person is sent to the app, replacing this history entry.
  const { isAuthenticated } = await auth();
  if (isAuthenticated) redirect(HOME_PATH);

  return (
    <AuthSplitLayout>
      <Suspense>
        <SignUp />
      </Suspense>
    </AuthSplitLayout>
  );
}
