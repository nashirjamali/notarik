"use client";

import { useState } from "react";
import { Card } from "@/components/Card";
import { CaptureModal } from "@/components/dashboard/CaptureModal";
import { SpendLimitChart } from "@/components/dashboard/SpendLimitChart";
import { TransactionDetailDrawer, TransactionTable } from "@/components/dashboard/TransactionTable";
import { useFinance } from "@/components/finance/FinanceProvider";
import { ArrowNarrowDownIcon } from "@/components/icons";
import { CATEGORY_META } from "@/lib/categories";
import { formatIDR } from "@/lib/format";
import { categoryTotals, dailySpend, monthLabel } from "@/lib/recap";
import type { Category, Transaction } from "@/lib/types";

const pct = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function DashboardHome() {
  const {
    txs,
    budget,
    loading,
    monthKey,
    monthTxs,
    monthSpent,
    remaining,
    openCapture,
    deleteTx,
    deleteItem,
  } = useFinance();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [detail, setDetail] = useState<Transaction | null>(null);

  const top = categoryTotals(monthTxs)[0];
  const usedPct = budget != null && budget > 0 ? (monthSpent / budget) * 100 : 0;
  const remainValue = remaining;
  const safe = remainValue == null || remainValue >= 0;
  const points = dailySpend(txs, monthKey);
  const recent = monthTxs.length > 0 ? monthTxs : txs;

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <p className="text-sm tracking-[0.28px] text-muted">Loading…</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <Card
        variant="primary"
        label="Add receipt"
        description="Photograph, upload, or type"
        action="Add receipt"
        onAction={openCapture}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card
          withIcon
          label={`Spent · ${monthLabel(monthKey)}`}
          value={formatIDR(monthSpent)}
          change={budget != null ? `${pct.format(usedPct)}% used` : "No limit"}
          trend={safe ? "up" : "down"}
          comparisonAmount={remainValue == null ? "" : formatIDR(Math.abs(remainValue))}
          comparisonSuffix={
            remainValue == null ? "" : remainValue >= 0 ? "left of monthly limit" : "over monthly limit"
          }
        />
        <Card
          withIcon
          label={remainValue == null ? "Budget remaining" : remainValue >= 0 ? "Remaining" : "Over budget"}
          value={remainValue == null ? "—" : formatIDR(Math.abs(remainValue))}
          change={budget != null ? `${pct.format(Math.max(0, 100 - usedPct))}% left` : "No limit"}
          trend={safe ? "up" : "down"}
          comparisonAmount={budget != null ? formatIDR(budget) : ""}
          comparisonSuffix={budget != null ? "monthly limit" : ""}
        />
      </div>

      <section className="flex flex-col gap-4 overflow-clip rounded-[12px] border border-solid border-border bg-bg p-4 lg:p-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold tracking-[0.28px] text-ink">Spend vs limit</h2>
            <p className="text-xs tracking-[0.24px] text-grey-400">
              {budget == null
                ? "No limit set — showing cumulative spend this month."
                : `${formatIDR(monthSpent)} of ${formatIDR(budget)} · ${pct.format(usedPct)}% used`}
            </p>
          </div>
          {top && (
            <p className="flex items-center gap-2 text-xs tracking-[0.24px] text-grey-400">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: CATEGORY_META[top.category].color }}
              />
              Top {top.category}
            </p>
          )}
        </div>
        <SpendLimitChart
          points={points}
          limit={budget}
          label={`Cumulative spend versus budget for ${monthLabel(monthKey)}`}
        />
      </section>

      <TransactionTable
        txs={recent}
        query={query}
        onQueryChange={setQuery}
        category={category}
        onCategoryChange={setCategory}
        title="Recent receipts"
        compact
        fill
        onOpen={setDetail}
        onDelete={deleteTx}
      />

      <CaptureModal />

      <TransactionDetailDrawer
        tx={detail ? txs.find((t) => t.id === detail.id) ?? detail : null}
        onClose={() => setDetail(null)}
        onDelete={async (id) => {
          const ok = await deleteTx(id);
          if (ok) setDetail(null);
        }}
        onDeleteItem={deleteItem}
      />
    </div>
  );
}
