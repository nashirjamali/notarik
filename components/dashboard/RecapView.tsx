"use client";

import { useState } from "react";
import Link from "next/link";
import { CHIP } from "@/components/dashboard/DashboardLayout";
import { useFinance } from "@/components/finance/FinanceProvider";
import { CalendarIcon, ChevronDownIcon } from "@/components/icons";
import { CATEGORY_META } from "@/lib/categories";
import { formatIDR } from "@/lib/format";
import {
  budgetSummary,
  categoryTotals,
  currentMonthKey,
  filterByMonth,
  grandTotal,
  listMonths,
  monthLabel,
  periodLabel,
  periodTxs,
  projectSpend,
  type Period,
} from "@/lib/recap";

export function RecapView() {
  const { txs, budget } = useFinance();
  const [period, setPeriod] = useState<Period>(currentMonthKey());
  const months = listMonths(txs);
  const activePeriod: Period =
    period === "all" || months.some((m) => m.key === period) || period === currentMonthKey()
      ? period
      : "all";
  const shown = periodTxs(txs, activePeriod);
  const slices = categoryTotals(shown);
  const total = grandTotal(shown);
  const budgetMonthKey = activePeriod === "all" ? currentMonthKey() : activePeriod;
  const budgetMonthTxs = filterByMonth(txs, budgetMonthKey);
  const summary = budget != null ? budgetSummary(budgetMonthTxs, budget) : null;
  const projection = projectSpend(txs);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex shrink-0 items-center justify-between gap-3">
        <h2 className="text-sm font-semibold tracking-[0.28px] text-ink">
          {periodLabel(activePeriod)}
        </h2>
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

      <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
      <section className="flex min-h-0 flex-col gap-5 overflow-auto rounded-[12px] border border-solid border-border bg-bg p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-sm font-semibold tracking-[0.28px] text-ink">Where it went</h2>
          <p className="text-xs tracking-[0.24px] text-grey-400">{periodLabel(activePeriod)}</p>
        </div>
        {slices.length === 0 ? (
          <p className="text-sm tracking-[0.28px] text-muted">No receipts in this period yet.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {slices.map((s) => (
              <li key={s.category} className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="flex items-center gap-2 text-sm tracking-[0.28px] text-ink">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: CATEGORY_META[s.category].color }}
                      aria-hidden
                    />
                    {s.category}
                  </span>
                  <span className="nums text-sm font-semibold text-ink">{formatIDR(s.total)}</span>
                </div>
                <div className="h-1.5 overflow-clip rounded-full bg-grey-100">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(s.share * 100, 2)}%`,
                      backgroundColor: CATEGORY_META[s.category].color,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
        {total > 0 && (
          <p className="nums text-xs tracking-[0.24px] text-grey-400">Total {formatIDR(total)}</p>
        )}
      </section>

      <div className="flex min-h-0 flex-col gap-4">
      <section className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto rounded-[12px] border border-solid border-border bg-bg p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold tracking-[0.28px] text-ink">Monthly budget</h2>
          <Link href="/settings" className="text-xs font-semibold tracking-[0.24px] text-primary hover:text-primary-hover">
            Change in Settings
          </Link>
        </div>
        {summary == null ? (
          <p className="text-sm tracking-[0.28px] text-muted">
            No monthly limit set. Add one in Settings to see remaining spend here.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            <p className="nums text-2xl font-semibold tracking-[-0.48px] text-ink">
              {formatIDR(summary.spent)}
              <span className="ml-2 text-sm font-medium tracking-[0.28px] text-grey-400">
                of {formatIDR(summary.limit)}
              </span>
            </p>
            <div
              className="h-1.5 overflow-clip rounded-full bg-grey-100"
              role="progressbar"
              aria-valuenow={Math.round(summary.percentUsed)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Budget used"
            >
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${Math.min(summary.percentUsed, 100)}%` }}
              />
            </div>
            <p className="nums text-sm tracking-[0.28px] text-muted">
              {summary.remaining >= 0
                ? `${formatIDR(summary.remaining)} left`
                : `${formatIDR(-summary.remaining)} over`}
              {" · "}
              {Math.round(summary.percentUsed)}% used
            </p>
          </div>
        )}
      </section>

      <section className="flex min-h-0 flex-1 flex-col gap-3 overflow-auto rounded-[12px] border border-solid border-border bg-grey-25 p-5">
        <h2 className="text-sm font-semibold tracking-[0.28px] text-ink">If your pace holds</h2>
        {!projection.ready ? (
          <p className="max-w-[52ch] text-sm leading-relaxed tracking-[0.28px] text-muted">
            Not enough data yet. Once you&apos;ve logged about a week of receipts (at least 5 expenses
            across 7+ days), we&apos;ll estimate where your current pace is heading.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-[12px] border border-solid border-border bg-bg px-4 py-3">
                <p className="text-xs tracking-[0.24px] text-grey-400">In ~2 months</p>
                <p className="nums mt-0.5 text-lg font-semibold tracking-[-0.32px] text-ink">
                  ≈ {formatIDR(projection.projected2m)}
                </p>
              </div>
              <div className="rounded-[12px] border border-solid border-border bg-bg px-4 py-3">
                <p className="text-xs tracking-[0.24px] text-grey-400">In ~4 months</p>
                <p className="nums mt-0.5 text-lg font-semibold tracking-[-0.32px] text-ink">
                  ≈ {formatIDR(projection.projected4m)}
                </p>
              </div>
            </div>
            <p className="max-w-[58ch] text-xs leading-relaxed tracking-[0.24px] text-grey-400">
              Estimated if your current pace continues —{" "}
              <span className="nums">{formatIDR(projection.dailyRate)}</span>/day across{" "}
              <span className="nums">{projection.daysCovered}</span> days. A straight-line guess only:
              it doesn&apos;t account for one-off purchases, seasonality, or income.
            </p>
          </>
        )}
      </section>
      </div>
      </div>
    </div>
  );
}
