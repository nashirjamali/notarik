"use client";

import { toast } from "sonner";
import { useExpenses } from "@/components/dashboard/ExpensesProvider";
import { BackupBar } from "@/components/BackupBar";

export default function DataPage() {
  const { transactions, importTransactions } = useExpenses();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Import & export</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Back up your expenses or restore from a spreadsheet.
        </p>
      </div>

      <BackupBar txs={transactions} onApply={importTransactions} onToast={toast.success} />
    </div>
  );
}
