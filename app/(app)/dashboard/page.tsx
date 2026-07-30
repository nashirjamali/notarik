"use client";

import { useExpenses } from "@/components/dashboard/ExpensesProvider";
import { DashboardEmptyState } from "@/components/dashboard/DashboardEmptyState";
import { DashboardOverview } from "@/components/dashboard/DashboardOverview";

export default function DashboardPage() {
  const {
    transactions,
    budget,
    period,
    setPeriod,
    months,
    activePeriod,
    shownTxs,
    budgetMonthTxs,
    budgetMonthLabel,
    periodLabelText,
  } = useExpenses();

  if (transactions.length === 0) {
    return <DashboardEmptyState />;
  }

  return (
    <DashboardOverview
      txs={shownTxs}
      allTxs={transactions}
      period={activePeriod}
      periodLabel={periodLabelText}
      months={months}
      onPeriodChange={setPeriod}
      budget={budget}
      monthTxs={budgetMonthTxs}
      monthLabel={budgetMonthLabel}
    />
  );
}
