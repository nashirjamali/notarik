"use client";

import { useExpenses } from "@/components/dashboard/ExpensesProvider";
import { Recap } from "@/components/Recap";
import { MonthSelector } from "@/components/MonthSelector";

export default function RecapPage() {
  const { months, activePeriod, setPeriod, shownTxs, periodLabelText } = useExpenses();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Recap</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Spending breakdown by category.
          </p>
        </div>
        <MonthSelector months={months} value={activePeriod} onChange={setPeriod} />
      </div>

      <Recap txs={shownTxs} label={periodLabelText} />
    </div>
  );
}
