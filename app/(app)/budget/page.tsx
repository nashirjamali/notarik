"use client";

import { useExpenses } from "@/components/dashboard/ExpensesProvider";
import { BudgetPanel } from "@/components/BudgetPanel";

export default function BudgetPage() {
  const { budget, budgetMonthTxs, budgetMonthLabel, saveBudget } = useExpenses();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Budget</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Set a monthly spending limit and track your progress.
        </p>
      </div>

      <BudgetPanel
        monthTxs={budgetMonthTxs}
        monthLabel={budgetMonthLabel}
        budget={budget}
        onSave={saveBudget}
      />
    </div>
  );
}
