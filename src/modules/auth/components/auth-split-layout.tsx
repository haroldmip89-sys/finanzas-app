import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { YupiWordmark } from "@/components/shared/yupi-wordmark";
import { ImageCarousel } from "@/components/shared/image-carousel";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { AUTH_BACK_LABEL } from "@/modules/auth/constants/auth-texts";
import { authSlides } from "@/modules/auth/content/auth-slides";

export function AuthSplitLayout({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-dvh bg-background text-foreground lg:grid lg:grid-cols-2">
      {/* Hidden below lg: the images are not shown nor downloaded on mobile. */}
      <div className="relative hidden bg-muted lg:block">
        <ImageCarousel
          slides={authSlides}
          sizes="(min-width: 1024px) 50vw, 0px"
          className="absolute inset-0"
        />
      </div>
      <div className="relative flex min-h-dvh items-center justify-center px-4 py-20">
        <Link
          href="/"
          aria-label="Yupi! · Inicio"
          className="absolute left-4 top-4 flex min-h-11 items-center rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <YupiWordmark height={36} />
        </Link>
        <div className="absolute right-4 top-4">
          <ThemeToggle />
        </div>
        <div className="flex w-full flex-col items-center gap-4">
          {children}
          <Link
            href="/"
            className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            {AUTH_BACK_LABEL}
          </Link>
        </div>
      </div>
    </main>
  );
}
