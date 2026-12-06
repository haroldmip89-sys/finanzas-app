import { UserButton } from "@clerk/nextjs";

import { ThemeToggle } from "@/components/shared/theme-toggle";

import { Greeting } from "./greeting";

export function TopBar() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 bg-background/95 px-4 backdrop-blur md:hidden">
      <Greeting />
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <UserButton />
      </div>
    </header>
  );
}
