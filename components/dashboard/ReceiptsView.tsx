"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CHIP } from "@/components/dashboard/DashboardLayout";
import { TransactionDetailDrawer, TransactionTable } from "@/components/dashboard/TransactionTable";
import { useFinance } from "@/components/finance/FinanceProvider";
import { CalendarIcon, ChevronDownIcon } from "@/components/icons";
import { filterByMonth, listMonths, monthLabel, type Period } from "@/lib/recap";
import type { Category, Transaction } from "@/lib/types";

function ReceiptsInner() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";
  const { txs, deleteTx, deleteItem } = useFinance();
  const [query, setQuery] = useState(initialQ);
  const [category, setCategory] = useState<Category | "all">("all");
  const [period, setPeriod] = useState<Period>("all");
  const [detail, setDetail] = useState<Transaction | null>(null);

  const months = listMonths(txs);
  const scoped = useMemo(
    () => (period === "all" ? txs : filterByMonth(txs, period)),
    [txs, period],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <label className={`flex h-10 items-center gap-2 overflow-clip rounded-[8px] px-3.5 ${CHIP}`}>
          <CalendarIcon size={16} />
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            aria-label="Month"
            className="appearance-none bg-transparent text-sm font-medium tracking-[0.28px] text-ink outline-none"
          >
            <option value="all">All time</option>
            {months.map((m) => (
              <option key={m.key} value={m.key}>
                {m.label}
              </option>
            ))}
          </select>
          <ChevronDownIcon size={16} className="text-ink" />
        </label>
        <p className="nums text-sm tracking-[0.28px] text-muted">
          {scoped.length} receipt{scoped.length === 1 ? "" : "s"}
          {period !== "all" ? ` in ${monthLabel(period)}` : ""}
        </p>
      </div>
      <TransactionTable
        txs={scoped}
        query={query}
        onQueryChange={setQuery}
        category={category}
        onCategoryChange={setCategory}
        fill
        onOpen={setDetail}
        onDelete={deleteTx}
      />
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

export function ReceiptsView() {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Suspense fallback={<p className="flex flex-1 items-center justify-center text-sm tracking-[0.28px] text-muted">Loading receipts…</p>}>
        <ReceiptsInner />
      </Suspense>
    </div>
  );
}
