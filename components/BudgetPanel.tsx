"use client";

import { useState } from "react";
import { IconCheck, IconPlus } from "@tabler/icons-react";
import { categoryMeta } from "@/lib/categories";
import { formatAmount, formatIDR, parseAmount } from "@/lib/format";
import {
  budgetSummary,
  categoryTotals,
  type BudgetStatus,
} from "@/lib/recap";
import type { Transaction } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress, ProgressIndicator, ProgressTrack } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const pct = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

const STATUS_VARIANT: Record<BudgetStatus, "default" | "secondary" | "destructive"> = {
  "on-track": "default",
  "near-limit": "secondary",
  over: "destructive",
};

const STATUS_COLOR: Record<BudgetStatus, string> = {
  "on-track": "var(--chart-2)",
  "near-limit": "var(--chart-4)",
  over: "var(--destructive)",
};

const STATUS_LABEL: Record<BudgetStatus, string> = {
  "on-track": "On track",
  "near-limit": "Near limit",
  over: "Over budget",
};

type Props = {
  monthTxs: Transaction[];
  monthLabel: string;
  budget: number | null;
  onSave: (next: number | null) => void;
};

export function BudgetPanel({ monthTxs, monthLabel, budget, onSave }: Props) {
  const [editing, setEditing] = useState(false);

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-4">
        <div>
          <CardTitle className="text-xl tracking-tight">
            Monthly budget
          </CardTitle>
          <CardDescription>{monthLabel}, all categories</CardDescription>
        </div>
        {!editing && (
          <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>
            <IconPlus size={16} />
            {budget != null ? "Edit limit" : "Set a limit"}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {editing ? (
          <BudgetEditor
            budget={budget}
            onDone={(next) => {
              onSave(next);
              setEditing(false);
            }}
            onCancel={() => setEditing(false)}
          />
        ) : budget == null ? (
          <p className="max-w-[52ch] text-sm leading-relaxed text-muted-foreground">
            No budget set. Add one total monthly limit and we&apos;ll track every
            receipt against it — you&apos;ll still see the breakdown by category
            below.
          </p>
        ) : (
          <Summary monthTxs={monthTxs} monthLabel={monthLabel} budget={budget} />
        )}
      </CardContent>
    </Card>
  );
}

function Summary({
  monthTxs,
  monthLabel,
  budget,
}: {
  monthTxs: Transaction[];
  monthLabel: string;
  budget: number;
}) {
  const s = budgetSummary(monthTxs, budget);
  const cats = categoryTotals(monthTxs);
  const over = s.status === "over";
  const filled = Math.min(s.percentUsed, 100);

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="nums font-heading text-3xl tracking-tight">
            {formatIDR(s.spent)}
          </p>
          <p className="nums mt-1 text-sm text-muted-foreground">
            of {formatIDR(s.limit)} budget
          </p>
        </div>
        <Badge variant={STATUS_VARIANT[s.status]}>{STATUS_LABEL[s.status]}</Badge>
      </div>

      <Progress
        value={filled}
        className="mt-4 gap-0"
        aria-label="Monthly budget used"
      >
        <ProgressTrack>
          <ProgressIndicator
            style={{ backgroundColor: STATUS_COLOR[s.status] }}
          />
        </ProgressTrack>
      </Progress>

      <div className="mt-2 flex items-baseline justify-between gap-3 text-sm">
        <span
          className={cn(
            "nums font-medium",
            s.status === "over" && "text-destructive",
            s.status === "near-limit" && "text-amber-600 dark:text-amber-400",
            s.status === "on-track" && "text-primary",
          )}
        >
          {over
            ? `${formatIDR(-s.remaining)} over`
            : `${formatIDR(s.remaining)} left`}
        </span>
        <span className="nums text-muted-foreground">
          {pct.format(s.percentUsed)}% used
        </span>
      </div>

      {cats.length > 0 && (
        <>
          <Separator className="my-5" />
          <p className="mb-3 text-xs font-medium text-muted-foreground">
            {monthLabel} by category
          </p>
          <ul className="space-y-2.5">
            {cats.map((c) => (
              <li
                key={c.category}
                className="flex items-baseline justify-between gap-3"
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className="size-2.5 rounded-full"
                    style={{ backgroundColor: categoryMeta(c.category).color }}
                    aria-hidden
                  />
                  <span className="text-sm">{c.category}</span>
                </span>
                <span className="nums text-sm text-muted-foreground">
                  {formatIDR(c.total)}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function BudgetEditor({
  budget,
  onDone,
  onCancel,
}: {
  budget: number | null;
  onDone: (next: number | null) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState(budget != null ? String(budget) : "");
  const value = parseAmount(draft);

  return (
    <div>
      <Label htmlFor="total-budget">Total to spend this month</Label>
      <div className="mt-2 flex items-center gap-2">
        <span className="text-base text-muted-foreground">Rp</span>
        <Input
          id="total-budget"
          inputMode="numeric"
          autoFocus
          value={value != null ? formatAmount(value) : ""}
          onChange={(e) => setDraft(e.target.value.replace(/[^\d]/g, ""))}
          placeholder="3.500.000"
          className="nums text-base"
        />
      </div>
      <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        {budget != null ? (
          <Button
            type="button"
            variant="ghost"
            onClick={() => onDone(null)}
            className="text-muted-foreground hover:text-destructive"
          >
            Remove budget
          </Button>
        ) : (
          <span />
        )}
        <div className="flex flex-col-reverse gap-2.5 sm:flex-row">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => onDone(value)}
            disabled={value == null || value <= 0}
          >
            <IconCheck size={18} />
            Save budget
          </Button>
        </div>
      </div>
    </div>
  );
}
