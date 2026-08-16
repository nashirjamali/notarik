"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { CashflowChart } from "@/components/dashboard/CashflowChart";
import { CHIP, IconChip } from "@/components/dashboard/DashboardLayout";
import { TransactionDetailDrawer, TransactionTable } from "@/components/dashboard/TransactionTable";
import { useFinance } from "@/components/finance/FinanceProvider";
import {
  ArrowNarrowDownIcon,
  ArrowNarrowUpIcon,
  CalendarIcon,
  CameraIcon,
  ChevronDownIcon,
  PlusIcon,
} from "@/components/icons";
import { formatIDR } from "@/lib/format";
import {
  dailySpend,
  daysElapsedInMonth,
  filterByMonth,
  grandTotal,
  listMonths,
  monthLabel,
  previousMonthKey,
} from "@/lib/recap";
import type { Category, Transaction } from "@/lib/types";

const pct = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
});

function mom(current: number, previous: number): { change: string; trend: "up" | "down" } {
  if (previous <= 0) {
    return { change: current > 0 ? "+100%" : "0%", trend: current > 0 ? "up" : "down" };
  }
  const n = ((current - previous) / previous) * 100;
  return { change: `${pct.format(n)}%`, trend: n >= 0 ? "up" : "down" };
}

export function DashboardHome() {
  const {
    txs,
    budget,
    loading,
    monthKey,
    monthSpent,
    remaining,
    openCapture,
    startManual,
    deleteTx,
    deleteItem,
  } = useFinance();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [detail, setDetail] = useState<Transaction | null>(null);
  const [period, setPeriod] = useState(monthKey);

  const months = listMonths(txs);
  const periodOptions = useMemo(() => {
    const keys = new Set(months.map((m) => m.key));
    keys.add(monthKey);
    return [...keys]
      .sort((a, b) => b.localeCompare(a))
      .map((key) => ({ key, label: monthLabel(key) }));
  }, [months, monthKey]);

  const scoped = useMemo(() => filterByMonth(txs, period), [txs, period]);
  const spent = grandTotal(scoped);
  const prevSpent = grandTotal(filterByMonth(txs, previousMonthKey(period)));
  const days = daysElapsedInMonth(period);
  const avg = days > 0 ? spent / days : 0;
  const prevAvg =
    daysElapsedInMonth(previousMonthKey(period)) > 0
      ? prevSpent / daysElapsedInMonth(previousMonthKey(period))
      : 0;
  const usedPct = budget != null && budget > 0 ? (monthSpent / budget) * 100 : 0;
  const remainPct = budget != null && budget > 0 ? Math.max(0, 100 - usedPct) : 0;
  const points = dailySpend(txs, period);
  const spentMom = mom(spent, prevSpent);
  const remainValue = period === monthKey && remaining != null ? remaining : budget != null ? budget - spent : null;

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <p className="text-sm text-muted">Loading your expenses…</p>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <IconChip label="Add a receipt" size={40} className="rounded-[8px]" onClick={() => openCapture("upload")}>
            <PlusIcon size={16} />
          </IconChip>
          <label className={`flex h-10 items-center gap-2 overflow-clip rounded-[8px] px-3.5 ${CHIP}`}>
            <CalendarIcon size={16} />
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              aria-label="Month"
              className="appearance-none bg-transparent text-sm font-medium tracking-[0.28px] text-ink outline-none"
            >
              {periodOptions.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.label}
                </option>
              ))}
            </select>
            <ChevronDownIcon size={16} className="text-ink" />
          </label>
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            className="flex-1 lg:flex-none"
            leftIcon={<ArrowNarrowDownIcon size={16} />}
            onClick={startManual}
          >
            Manual entry
          </Button>
          <Button
            variant="primary"
            size="sm"
            className="flex-1 lg:flex-none"
            leftIcon={<CameraIcon size={16} />}
            onClick={() => openCapture("upload")}
          >
            Add receipt
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card
          withIcon
          label="Spent this month"
          value={formatIDR(period === monthKey ? monthSpent : spent)}
          change={spentMom.change}
          trend={spentMom.trend === "up" ? "down" : "up"}
          comparisonAmount={formatIDR(prevSpent)}
          comparisonSuffix="last month"
          icon={<ArrowNarrowUpIcon size={20} />}
        />
        <Card
          withIcon
          label="Budget remaining"
          value={remainValue == null ? "—" : formatIDR(remainValue)}
          change={budget != null ? `${pct.format(remainPct)}%` : "—"}
          trend={remainValue != null && remainValue >= 0 ? "up" : "down"}
          comparisonAmount={budget != null ? formatIDR(budget) : undefined}
          comparisonSuffix={budget != null ? "monthly limit" : undefined}
          icon={<ArrowNarrowDownIcon size={20} />}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card
          label="Spent"
          value={formatIDR(spent)}
          change={spentMom.change}
          trend={spentMom.trend === "up" ? "down" : "up"}
        />
        <Card
          label="Remaining"
          value={remainValue == null ? "—" : formatIDR(remainValue)}
          change={budget != null ? `${Math.round(usedPct)}% used` : "No limit"}
          trend={remainValue != null && remainValue >= 0 ? "up" : "down"}
        />
        <Card
          label="Receipts"
          value={String(scoped.length)}
          change={mom(scoped.length, filterByMonth(txs, previousMonthKey(period)).length).change}
          trend={mom(scoped.length, filterByMonth(txs, previousMonthKey(period)).length).trend}
        />
        <Card
          label="Avg / day"
          value={formatIDR(avg)}
          change={mom(avg, prevAvg).change}
          trend={mom(avg, prevAvg).trend}
        />
      </div>

      <section className="flex w-full flex-col gap-4 overflow-clip rounded-[12px] border border-solid border-border bg-bg p-4 lg:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold tracking-[0.28px] text-ink">Cashflow</h2>
            <p className="text-xs tracking-[0.24px] text-grey-400">Daily spend in {monthLabel(period)}</p>
          </div>
        </div>
        <CashflowChart points={points} label={`Daily spend for ${monthLabel(period)}`} />
      </section>

      <TransactionTable
        txs={scoped}
        query={query}
        onQueryChange={setQuery}
        category={category}
        onCategoryChange={setCategory}
        compact
        onOpen={setDetail}
        onDelete={deleteTx}
      />

      {scoped.length > 8 && (
        <p className="text-center">
          <Link href="/transactions" className="text-sm font-semibold text-primary hover:text-primary-hover">
            View all transactions
          </Link>
        </p>
      )}

      <TransactionDetailDrawer
        tx={detail ? txs.find((t) => t.id === detail.id) ?? detail : null}
        onClose={() => setDetail(null)}
        onDelete={async (id) => {
          const ok = await deleteTx(id);
          if (ok) setDetail(null);
        }}
        onDeleteItem={deleteItem}
      />
    </>
  );
}
