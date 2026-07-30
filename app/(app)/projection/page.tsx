"use client";

import { useExpenses } from "@/components/dashboard/ExpensesProvider";
import { Projection } from "@/components/Projection";

export default function ProjectionPage() {
  const { transactions } = useExpenses();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Projection</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          A rough estimate if your current pace continues.
        </p>
      </div>

      <Projection txs={transactions} />
    </div>
  );
}
