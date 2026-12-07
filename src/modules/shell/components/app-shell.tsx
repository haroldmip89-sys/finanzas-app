"use client";

import { Menu } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { SIDEBAR_TEXTS } from "../constants/sidebar";
import { useSidebarVisibility } from "../hooks/use-sidebar-visibility";
import { PageTransition } from "./page-transition";

type AppShellProps = { sidebar: ReactNode; children: ReactNode };

/** Desktop sidebar (hideable with a hamburger button) plus the main content. */
export function AppShell({ sidebar, children }: AppShellProps) {
  const { hidden, toggle } = useSidebarVisibility();

  return (
    <>
      {!hidden && sidebar}
      <main
        id="contenido"
        className={cn(
          "mx-auto w-full max-w-6xl overflow-x-clip px-4 py-6 pb-[calc(6rem+env(safe-area-inset-bottom))] md:mx-0 md:w-auto md:max-w-none md:px-6 md:pb-8 lg:px-8",
          hidden ? "md:ml-0" : "md:ml-22 lg:ml-58",
        )}
      >
        <div className="mb-2 hidden md:block">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={hidden ? SIDEBAR_TEXTS.show : SIDEBAR_TEXTS.hide}
            aria-expanded={!hidden}
            aria-controls="menu-lateral"
            onClick={toggle}
            className="size-11"
          >
            <Menu aria-hidden="true" className="size-5" />
          </Button>
        </div>
        <PageTransition>{children}</PageTransition>
      </main>
    </>
  );
}
