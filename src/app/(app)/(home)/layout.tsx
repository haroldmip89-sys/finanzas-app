import type { ReactNode } from "react";

import { HomeTabs } from "@/modules/shell/components/home-tabs";

// Route group: it does not change the URLs (/dashboard and /weekly).
export default function HomeLayout({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-6">
      <HomeTabs />
      {children}
    </div>
  );
}
