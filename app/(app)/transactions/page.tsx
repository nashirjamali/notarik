"use client";

import { useExpenses } from "@/components/dashboard/ExpensesProvider";
import { TransactionList } from "@/components/TransactionList";
import { MonthSelector } from "@/components/MonthSelector";

export default function TransactionsPage() {
  const {
    months,
    activePeriod,
    setPeriod,
    shownTxs,
    deleteTransaction,
    deleteTransactionItem,
  } = useExpenses();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Transactions</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            All logged receipts, newest first.
          </p>
        </div>
        <MonthSelector months={months} value={activePeriod} onChange={setPeriod} />
      </div>

      <TransactionList
        txs={shownTxs}
        onDelete={deleteTransaction}
        onDeleteItem={deleteTransactionItem}
        grouped={activePeriod === "all"}
      />
    </div>
  );
}
