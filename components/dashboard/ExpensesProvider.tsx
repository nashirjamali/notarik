"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import {
  type Period,
  currentMonthKey,
  filterByMonth,
  listMonths,
  monthLabel,
  periodLabel,
  periodTxs,
} from "@/lib/recap";
import type { Item, Transaction } from "@/lib/types";

type ExpensesContextValue = {
  transactions: Transaction[];
  budget: number | null;
  loading: boolean;
  period: Period;
  setPeriod: (period: Period) => void;
  total: number;
  months: { key: string; label: string }[];
  activePeriod: Period;
  shownTxs: Transaction[];
  budgetMonthTxs: Transaction[];
  budgetMonthLabel: string;
  periodLabelText: string;
  refresh: () => Promise<void>;
  saveTransaction: (tx: Transaction) => Promise<boolean>;
  deleteTransaction: (id: string) => Promise<boolean>;
  deleteTransactionItem: (txId: string, itemIndex: number) => Promise<boolean>;
  saveBudget: (next: number | null) => Promise<boolean>;
  importTransactions: (rows: Transaction[], mode: "merge" | "replace") => Promise<boolean>;
};

const ExpensesContext = createContext<ExpensesContextValue | null>(null);

async function readTransactions(): Promise<Transaction[]> {
  const res = await fetch("/api/transactions");
  if (!res.ok) throw new Error("Could not load expenses.");
  const data = await res.json();
  return Array.isArray(data.transactions) ? data.transactions : [];
}

async function readBudget(): Promise<number | null> {
  const res = await fetch("/api/budget");
  if (!res.ok) throw new Error("Could not load budget.");
  const data = await res.json();
  return typeof data.monthlyTotal === "number" ? data.monthlyTotal : null;
}

export function ExpensesProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budget, setBudget] = useState<number | null>(null);
  const [period, setPeriod] = useState<Period>("all");
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [txs, nextBudget] = await Promise.all([readTransactions(), readBudget()]);
    setTransactions(txs);
    setBudget(nextBudget);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await refresh();
      } catch {
        if (!cancelled) toast.error("Could not load your saved data.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refresh]);

  const total = useMemo(
    () => transactions.reduce((sum, tx) => sum + tx.total, 0),
    [transactions],
  );
  const months = useMemo(() => listMonths(transactions), [transactions]);
  const activePeriod: Period =
    period === "all" || months.some((m) => m.key === period) ? period : "all";
  const shownTxs = useMemo(
    () => periodTxs(transactions, activePeriod),
    [transactions, activePeriod],
  );
  const budgetMonthKey = activePeriod === "all" ? currentMonthKey() : activePeriod;
  const budgetMonthTxs = useMemo(
    () => filterByMonth(transactions, budgetMonthKey),
    [transactions, budgetMonthKey],
  );
  const budgetMonthLabel =
    activePeriod === "all" ? "This month" : monthLabel(activePeriod);
  const periodLabelText = periodLabel(activePeriod);

  async function saveTransaction(tx: Transaction) {
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tx),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error ?? "Could not save expense.");
        return false;
      }
      setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
      return true;
    } catch {
      toast.error("Could not save expense.");
      return false;
    }
  }

  async function deleteTransaction(id: string) {
    try {
      const res = await fetch(`/api/transactions?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error ?? "Could not delete expense.");
        return false;
      }
      setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
      toast.success("Expense deleted");
      return true;
    } catch {
      toast.error("Could not delete expense.");
      return false;
    }
  }

  async function deleteTransactionItem(txId: string, itemIndex: number) {
    const tx = transactions.find((t) => t.id === txId);
    if (!tx) return false;
    const nextItems: Item[] = tx.items.filter((_, i) => i !== itemIndex);
    try {
      const res = await fetch("/api/transactions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: txId, items: nextItems }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error ?? "Could not delete item.");
        return false;
      }
      setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
      toast.success("Item deleted");
      return true;
    } catch {
      toast.error("Could not delete item.");
      return false;
    }
  }

  async function saveBudget(next: number | null) {
    try {
      const res = await fetch("/api/budget", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ monthlyTotal: next }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error ?? "Could not save budget.");
        return false;
      }
      setBudget(typeof data.monthlyTotal === "number" ? data.monthlyTotal : null);
      return true;
    } catch {
      toast.error("Could not save budget.");
      return false;
    }
  }

  async function importTransactions(rows: Transaction[], mode: "merge" | "replace") {
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, transactions: rows }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error ?? "Could not import expenses.");
        return false;
      }
      setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
      return true;
    } catch {
      toast.error("Could not import expenses.");
      return false;
    }
  }

  const value: ExpensesContextValue = {
    transactions,
    budget,
    loading,
    period,
    setPeriod,
    total,
    months,
    activePeriod,
    shownTxs,
    budgetMonthTxs,
    budgetMonthLabel,
    periodLabelText,
    refresh,
    saveTransaction,
    deleteTransaction,
    deleteTransactionItem,
    saveBudget,
    importTransactions,
  };

  return <ExpensesContext.Provider value={value}>{children}</ExpensesContext.Provider>;
}

export function useExpenses() {
  const ctx = useContext(ExpensesContext);
  if (!ctx) throw new Error("useExpenses must be used within ExpensesProvider");
  return ctx;
}
