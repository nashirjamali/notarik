"use client";

import { ExpensesProvider } from "@/components/dashboard/ExpensesProvider";
import { AppShell } from "@/components/dashboard/AppShell";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ExpensesProvider>
      <AppShell>{children}</AppShell>
    </ExpensesProvider>
  );
}
