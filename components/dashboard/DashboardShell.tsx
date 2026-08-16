"use client";

import { useState, type ReactNode } from "react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { FinanceProvider, useFinance } from "@/components/finance/FinanceProvider";
import { CaptureModal } from "@/components/finance/CaptureModal";
import { Toast } from "@/components/Toast";

function ShellInner({ children }: { children: ReactNode }) {
  const { monthSpent, budget, toast, setToast } = useFinance();
  const [dark, setDark] = useState(false);

  return (
    <>
      <DashboardLayout
        dark={dark}
        onDarkChange={setDark}
        spent={monthSpent}
        limit={budget}
      >
        {children}
      </DashboardLayout>
      <CaptureModal />
      {toast && <Toast message={toast} onDismiss={() => setToast("")} />}
    </>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  return (
    <FinanceProvider>
      <ShellInner>{children}</ShellInner>
    </FinanceProvider>
  );
}
