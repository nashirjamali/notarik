"use client";

import { categoryMeta } from "@/lib/categories";
import { formatIDR } from "@/lib/format";
import { categoryTotals, grandTotal } from "@/lib/recap";
import type { Transaction } from "@/lib/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress, ProgressIndicator, ProgressTrack } from "@/components/ui/progress";
import { DonutChart } from "./DonutChart";

const pct = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function Recap({ txs, label }: { txs: Transaction[]; label: string }) {
  const slices = categoryTotals(txs);
  const total = grandTotal(txs);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl tracking-tight">
          Where it went
        </CardTitle>
        <CardDescription>{label}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center gap-7 sm:flex-row sm:items-center sm:gap-9">
          <div className="relative grid place-items-center">
            <DonutChart slices={slices} />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[0.6875rem] font-medium uppercase tracking-wide text-muted-foreground">
                Total
              </span>
              <span className="nums font-heading text-xl tracking-tight text-foreground">
                {formatIDR(total)}
              </span>
            </div>
          </div>

          <ul className="w-full flex-1 space-y-1">
            {slices.map((s) => (
              <li key={s.category}>
                <div className="flex items-baseline justify-between gap-3 py-1.5">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: categoryMeta(s.category).color }}
                      aria-hidden
                    />
                    <span className="truncate text-sm">{s.category}</span>
                    <span className="nums shrink-0 text-xs text-muted-foreground">
                      {pct.format(s.share * 100)}%
                    </span>
                  </span>
                  <span className="nums shrink-0 text-sm font-medium">
                    {formatIDR(s.total)}
                  </span>
                </div>
                <Progress value={Math.max(s.share * 100, 2)} className="gap-0">
                  <ProgressTrack className="h-1">
                    <ProgressIndicator
                      className="rounded-full"
                      style={{ backgroundColor: categoryMeta(s.category).color }}
                    />
                  </ProgressTrack>
                </Progress>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
