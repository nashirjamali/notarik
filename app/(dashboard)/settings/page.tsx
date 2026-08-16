"use client";

import { BackupBar } from "@/components/BackupBar";
import { BudgetPanel } from "@/components/BudgetPanel";
import { Button } from "@/components/Button";
import { useFinance } from "@/components/finance/FinanceProvider";
import { currentMonthKey, monthLabel } from "@/lib/recap";

export default function SettingsPage() {
  const { txs, budget, saveBudget, importTxs, setToast, logout, monthTxs } = useFinance();
  const monthKey = currentMonthKey();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <section className="rounded-[12px] border border-border bg-bg p-5">
        <h2 className="text-sm font-semibold tracking-[0.28px] text-ink">Account</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          You&apos;re signed in to this Notarik workspace. Receipts and the monthly budget are stored in the database.
        </p>
        <div className="mt-4">
          <Button variant="secondary" size="sm" onClick={logout}>
            Sign out
          </Button>
        </div>
      </section>

      <BudgetPanel
        monthTxs={monthTxs}
        monthLabel={monthLabel(monthKey)}
        budget={budget}
        onSave={saveBudget}
      />

      <BackupBar txs={txs} onApply={importTxs} onToast={setToast} />
    </div>
  );
}
