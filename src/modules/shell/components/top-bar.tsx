import { UserButton } from "@clerk/nextjs";
import Link from "next/link";

import { ThemeToggle } from "@/components/shared/theme-toggle";
import { YupiWordmark } from "@/components/shared/yupi-wordmark";
import { HOME_PATH } from "@/lib/routes";

import { Greeting } from "./greeting";

/** Mobile header: the greeting on the left, the Yupi! lettering in the centre and the account buttons on the right. */
export function TopBar() {
  return (
    <header className="sticky top-0 z-30 grid h-14 grid-cols-[1fr_auto_1fr] items-center gap-2 bg-background/95 px-4 backdrop-blur md:hidden">
      <div className="min-w-0">
        <Greeting />
      </div>
      <Link
        href={HOME_PATH}
        aria-label="Yupi! · Inicio"
        className="flex min-h-11 items-center rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <YupiWordmark height={32} />
      </Link>
      <div className="flex items-center justify-end gap-2">
        <ThemeToggle />
        <UserButton />
      </div>
    </header>
  );
}
