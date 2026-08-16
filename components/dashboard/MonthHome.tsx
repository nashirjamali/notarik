"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/Card";
import { TransactionDetailDrawer, TransactionTable } from "@/components/dashboard/TransactionTable";
import { useFinance } from "@/components/finance/FinanceProvider";
import { ArrowNarrowDownIcon } from "@/components/icons";
import { CATEGORY_META } from "@/lib/categories";
import { formatIDR } from "@/lib/format";
import {
  categoryTotals,
  daysElapsedInMonth,
  daysInMonth,
  monthLabel,
} from "@/lib/recap";
import type { Category, Transaction } from "@/lib/types";

const pct = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function MonthHome() {
  const { txs, budget, loading, monthKey, monthTxs, monthSpent, remaining, deleteTx, deleteItem } =
    useFinance();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [detail, setDetail] = useState<Transaction | null>(null);

  const top = categoryTotals(monthTxs)[0];
  const days = daysElapsedInMonth(monthKey);
  const avg = days > 0 ? monthSpent / days : 0;
  const usedPct = budget != null && budget > 0 ? (monthSpent / budget) * 100 : 0;
  const monthDays = daysInMonth(monthKey);
  const projected = avg * monthDays;
  const remainValue = remaining;
  const safe = remainValue == null || remainValue >= 0;

  const pace = useMemo(() => {
    if (monthTxs.length === 0) return "No receipts this month yet.";
    if (budget == null) {
      return `About ${formatIDR(avg)} per day so far. Set a limit in Settings to track remaining.`;
    }
    if (projected > budget) {
      return `At this pace you’ll spend about ${formatIDR(projected)} this month — over the ${formatIDR(budget)} limit.`;
    }
    return `At this pace you’ll spend about ${formatIDR(projected)} of ${formatIDR(budget)} this month.`;
  }, [avg, budget, monthTxs.length, projected]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <p className="text-sm tracking-[0.28px] text-muted">Loading…</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="grid gap-4 lg:grid-cols-2">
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
          icon={<ArrowNarrowDownIcon size={20} />}
        />
        <section className="flex flex-col justify-center gap-4 overflow-clip rounded-[12px] border border-solid border-border bg-bg p-4">
          <div>
            <p className="text-sm font-medium tracking-[0.28px] text-grey-500">
              {remainValue == null ? "No monthly limit" : remainValue >= 0 ? "Remaining" : "Over budget"}
            </p>
            <p className="nums mt-1 text-[32px] leading-[1.25] font-semibold tracking-[-0.64px] text-ink">
              {remainValue == null ? "—" : formatIDR(Math.abs(remainValue))}
            </p>
          </div>
          {top && (
            <div className="flex items-center gap-3">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: CATEGORY_META[top.category].color }}
                aria-hidden
              />
              <p className="min-w-0 flex-1 text-sm tracking-[0.28px] text-ink">
                Top: <span className="font-semibold">{top.category}</span>
              </p>
              <p className="nums text-sm font-semibold text-ink">{formatIDR(top.total)}</p>
            </div>
          )}
          <p className="text-sm leading-relaxed tracking-[0.28px] text-muted">{pace}</p>
        </section>
      </div>

      <TransactionTable
        txs={monthTxs}
        query={query}
        onQueryChange={setQuery}
        category={category}
        onCategoryChange={setCategory}
        title="This month’s receipts"
        compact
        fill
        onOpen={setDetail}
        onDelete={deleteTx}
      />

      {monthTxs.length > 8 && (
        <p className="shrink-0 text-center">
          <Link href="/receipts" className="text-sm font-semibold tracking-[0.28px] text-primary hover:text-primary-hover">
            View all receipts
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
    </div>
  );
}
