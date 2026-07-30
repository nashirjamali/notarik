"use client";

import Link from "next/link";
import {
  IconArrowRight,
  IconCamera,
  IconChartPie,
  IconDatabase,
  IconList,
  IconTrendingUp,
  IconWallet,
} from "@tabler/icons-react";
import { DonutChart } from "@/components/DonutChart";
import { MonthSelector } from "@/components/MonthSelector";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress, ProgressIndicator, ProgressTrack } from "@/components/ui/progress";
import { categoryMeta } from "@/lib/categories";
import { DASHBOARD_ROUTES } from "@/lib/dashboard-routes";
import { formatDate, formatIDR } from "@/lib/format";
import {
  budgetSummary,
  categoryTotals,
  grandTotal,
  projectSpend,
  type Period,
} from "@/lib/recap";
import type { Transaction } from "@/lib/types";
import { cn } from "@/lib/utils";

const pct = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

type DashboardOverviewProps = {
  txs: Transaction[];
  allTxs: Transaction[];
  period: Period;
  periodLabel: string;
  months: { key: string; label: string }[];
  onPeriodChange: (period: Period) => void;
  budget: number | null;
  monthTxs: Transaction[];
  monthLabel: string;
};

const QUICK_LINKS = [
  { href: DASHBOARD_ROUTES.recap, label: "Recap", icon: IconChartPie },
  { href: DASHBOARD_ROUTES.transactions, label: "Transactions", icon: IconList },
  { href: DASHBOARD_ROUTES.budget, label: "Budget", icon: IconWallet },
  { href: DASHBOARD_ROUTES.projection, label: "Projection", icon: IconTrendingUp },
  { href: DASHBOARD_ROUTES.backup, label: "Import & export", icon: IconDatabase },
] as const;

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function RecentRow({ tx }: { tx: Transaction }) {
  const meta = categoryMeta(tx.category);

  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <div className="flex min-w-0 items-center gap-3">
        <span
          className="size-2 shrink-0 rounded-full"
          style={{ backgroundColor: meta.color }}
          aria-hidden
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">{tx.merchant}</p>
          <p className="text-xs text-muted-foreground">
            {formatDate(tx.date)} · {tx.category}
          </p>
        </div>
      </div>
      <span className="nums shrink-0 text-sm font-medium">{formatIDR(tx.total)}</span>
    </div>
  );
}

function ProjectionTeaser({ txs }: { txs: Transaction[] }) {
  const p = projectSpend(txs);

  return (
    <div className="rounded-3xl border border-dashed border-border bg-card/60 px-4 py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground">Spend pace</p>
          {p.ready ? (
            <p className="nums mt-1 text-sm text-muted-foreground">
              ≈ {formatIDR(p.projected2m)} in ~2 months at current rate
            </p>
          ) : (
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Log a week of receipts to unlock a rough pace estimate.
            </p>
          )}
          {p.ready && (
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Estimate only — not a forecast.
            </p>
          )}
        </div>
        <Link
          href={DASHBOARD_ROUTES.projection}
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "shrink-0 text-muted-foreground",
          )}
        >
          Details
          <IconArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}

export function DashboardOverview({
  txs,
  allTxs,
  period,
  periodLabel,
  months,
  onPeriodChange,
  budget,
  monthTxs,
  monthLabel,
}: DashboardOverviewProps) {
  const total = grandTotal(txs);
  const slices = categoryTotals(txs);
  const top = slices[0];
  const recent = [...txs]
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);
  const budgetSnap = budget != null ? budgetSummary(monthTxs, budget) : null;

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{greeting()}</p>
          <h1 className="text-2xl font-semibold tracking-tight text-balance">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">{periodLabel}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <MonthSelector months={months} value={period} onChange={onPeriodChange} />
          <Link href={DASHBOARD_ROUTES["add-receipt"]} className={cn(buttonVariants())}>
            <IconCamera size={18} stroke={1.6} />
            Add receipt
          </Link>
        </div>
      </header>

      <section className="rounded-3xl bg-card px-5 py-5 sm:px-6 sm:py-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">Total spent</p>
            <p className="nums mt-1 text-4xl font-semibold tracking-tight">{formatIDR(total)}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {txs.length} receipt{txs.length !== 1 ? "s" : ""}
              {top ? (
                <>
                  {" "}
                  · mostly{" "}
                  <span className="font-medium text-foreground">{top.category}</span> (
                  {pct.format(top.share * 100)}%)
                </>
              ) : null}
            </p>
          </div>

          <div className="w-full lg:max-w-sm">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">Monthly budget</p>
              {budgetSnap ? (
                <Badge
                  variant={
                    budgetSnap.status === "over"
                      ? "destructive"
                      : budgetSnap.status === "near-limit"
                        ? "secondary"
                        : "default"
                  }
                >
                  {budgetSnap.status === "on-track"
                    ? "On track"
                    : budgetSnap.status === "near-limit"
                      ? "Near limit"
                      : "Over"}
                </Badge>
              ) : null}
            </div>
            {budgetSnap ? (
              <div className="mt-3 space-y-2">
                <Progress value={Math.min(budgetSnap.percentUsed, 100)}>
                  <ProgressTrack className="h-2">
                    <ProgressIndicator className="h-full" />
                  </ProgressTrack>
                </Progress>
                <p className="nums text-xs text-muted-foreground">
                  {formatIDR(budgetSnap.spent)} of {formatIDR(budgetSnap.limit)} ·{" "}
                  {formatIDR(budgetSnap.remaining)} left · {monthLabel}
                </p>
              </div>
            ) : (
              <div className="mt-2 flex items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">No monthly limit yet</p>
                <Link
                  href={DASHBOARD_ROUTES.budget}
                  className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                >
                  Set limit
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2 xl:gap-5">
        <Card>
          <CardHeader className="flex-row items-center justify-between gap-3">
            <CardTitle className="text-lg tracking-tight">Where it went</CardTitle>
            <Link
              href={DASHBOARD_ROUTES.recap}
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "text-muted-foreground",
              )}
            >
              Open recap
              <IconArrowRight size={16} />
            </Link>
          </CardHeader>
          <CardContent>
            {slices.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Your category breakdown appears after the first receipt.
              </p>
            ) : (
              <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
                <div className="relative grid place-items-center">
                  <DonutChart slices={slices} size={152} />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xs text-muted-foreground">Total</span>
                    <span className="nums text-lg font-semibold tracking-tight">
                      {formatIDR(total)}
                    </span>
                  </div>
                </div>
                <ul className="w-full flex-1 space-y-2">
                  {slices.slice(0, 5).map((slice) => (
                    <li
                      key={slice.category}
                      className="flex items-baseline justify-between gap-3 text-sm"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className="size-2 shrink-0 rounded-full"
                          style={{ backgroundColor: categoryMeta(slice.category).color }}
                          aria-hidden
                        />
                        <span className="truncate">{slice.category}</span>
                      </span>
                      <span className="nums shrink-0 font-medium">
                        {formatIDR(slice.total)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-col gap-5">
          <Card className="flex-1">
            <CardHeader className="flex-row items-center justify-between gap-3">
              <CardTitle className="text-lg tracking-tight">Recent activity</CardTitle>
              <Link
                href={DASHBOARD_ROUTES.transactions}
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "text-muted-foreground",
                )}
              >
                View all
                <IconArrowRight size={16} />
              </Link>
            </CardHeader>
            <CardContent>
              {recent.length === 0 ? (
                <p className="text-sm text-muted-foreground">No receipts logged yet.</p>
              ) : (
                <div className="divide-y divide-border">
                  {recent.map((tx) => (
                    <RecentRow key={tx.id} tx={tx} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <ProjectionTeaser txs={allTxs} />
        </div>
      </div>

      <section>
        <p className="mb-3 text-sm font-medium text-foreground">Go to</p>
        <div className="flex flex-wrap gap-2">
          {QUICK_LINKS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "rounded-full",
              )}
            >
              <Icon size={16} stroke={1.6} />
              {label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
