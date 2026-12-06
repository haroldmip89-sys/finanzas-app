import type { ReactNode } from "react";

import { SavingsTabs } from "@/modules/shell/components/savings-tabs";

// Route group: it does not change the URLs (/accounts and /goals).
export default function SavingsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-6">
      <SavingsTabs />
      {children}
    </div>
  );
}
