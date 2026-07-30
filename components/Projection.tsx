"use client";

import { IconTrendingUp } from "@tabler/icons-react";
import { formatIDR } from "@/lib/format";
import { projectSpend } from "@/lib/recap";
import type { Transaction } from "@/lib/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function Projection({ txs }: { txs: Transaction[] }) {
  const p = projectSpend(txs);

  return (
    <Card className="border-dashed shadow-none ring-1 ring-foreground/5">
      <CardHeader>
        <div className="flex items-center gap-2">
          <IconTrendingUp size={18} className="text-muted-foreground" />
          <CardTitle className="text-sm font-medium">If your pace holds</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {!p.ready ? (
          <CardDescription className="max-w-[52ch] leading-relaxed">
            Not enough data yet. Once you&apos;ve logged about a week of receipts
            (at least 5 expenses across 7+ days), we&apos;ll estimate where your
            current pace is heading.
          </CardDescription>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4">
              <Estimate label="In ~2 months" value={p.projected2m} />
              <Estimate label="In ~4 months" value={p.projected4m} />
            </div>
            <p className="mt-4 max-w-[58ch] text-xs leading-relaxed text-muted-foreground">
              Estimated if your current pace continues —{" "}
              <span className="nums">{formatIDR(p.dailyRate)}</span>/day across{" "}
              <span className="nums">{p.daysCovered}</span> days. A straight-line
              guess only: it doesn&apos;t account for one-off purchases, seasonality,
              or income.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function Estimate({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-3xl bg-background px-4 py-3 ring-1 ring-foreground/5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="nums mt-0.5 text-lg tracking-tight">
        ≈ {formatIDR(value)}
      </p>
    </div>
  );
}
