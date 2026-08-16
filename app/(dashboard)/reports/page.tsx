"use client";

import { Recap } from "@/components/Recap";
import { BudgetPanel } from "@/components/BudgetPanel";
import { Projection } from "@/components/Projection";
import { CHIP } from "@/components/dashboard/DashboardLayout";
import { useFinance } from "@/components/finance/FinanceProvider";
import { CalendarIcon, ChevronDownIcon } from "@/components/icons";
import {
  currentMonthKey,
  filterByMonth,
  listMonths,
  monthLabel,
  periodLabel,
  periodTxs,
  type Period,
} from "@/lib/recap";
import { useState } from "react";

export default function ReportsPage() {
  const { txs, budget, saveBudget } = useFinance();
  const [period, setPeriod] = useState<Period>(currentMonthKey());
  const months = listMonths(txs);
  const activePeriod: Period =
    period === "all" || months.some((m) => m.key === period) || period === currentMonthKey()
      ? period
      : "all";
  const shownTxs = periodTxs(txs, activePeriod);
  const budgetMonthKey = activePeriod === "all" ? currentMonthKey() : activePeriod;
  const budgetMonthTxs = filterByMonth(txs, budgetMonthKey);
  const budgetMonthLabel =
    activePeriod === "all" ? "This month" : monthLabel(activePeriod);

  return (
    <>
      <div className="flex items-center justify-end">
        <label className={`flex h-10 items-center gap-2 overflow-clip rounded-[8px] px-3.5 ${CHIP}`}>
          <CalendarIcon size={16} />
          <select
            value={activePeriod}
            onChange={(e) => setPeriod(e.target.value)}
            aria-label="Period"
            className="appearance-none bg-transparent text-sm font-medium tracking-[0.28px] text-ink outline-none"
          >
            <option value="all">All time</option>
            {!months.some((m) => m.key === currentMonthKey()) && (
              <option value={currentMonthKey()}>{monthLabel(currentMonthKey())}</option>
            )}
            {months.map((m) => (
              <option key={m.key} value={m.key}>
                {m.label}
              </option>
            ))}
          </select>
          <ChevronDownIcon size={16} className="text-ink" />
        </label>
      </div>
      <Recap txs={shownTxs} label={periodLabel(activePeriod)} />
      <BudgetPanel
        monthTxs={budgetMonthTxs}
        monthLabel={budgetMonthLabel}
        budget={budget}
        onSave={saveBudget}
      />
      <Projection txs={txs} />
    </>
  );
}
