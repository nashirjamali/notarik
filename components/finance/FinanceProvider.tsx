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
import type { ExtractionResult, Transaction } from "@/lib/types";
import { prepareImage } from "@/lib/image";
import { pdfFirstPageToImage } from "@/lib/pdf";
import { formatIDR } from "@/lib/format";
import { MOCK_BUDGET, MOCK_TRANSACTIONS, isMockData } from "@/lib/mock-data";
import {
  currentMonthKey,
  filterByMonth,
  grandTotal,
} from "@/lib/recap";

export type CaptureStage = "idle" | "extracting" | "review" | "manual" | "error" | "saved";

export const BLANK_RESULT: ExtractionResult = {
  merchant: null,
  date: null,
  total: null,
  currency: "IDR",
  category: "Other",
  items: [],
};

type FinanceContextValue = {
  txs: Transaction[];
  budget: number | null;
  loading: boolean;
  toast: string;
  setToast: (message: string) => void;
  monthKey: string;
  monthTxs: Transaction[];
  monthSpent: number;
  remaining: number | null;
  captureOpen: boolean;
  stage: CaptureStage;
  preview: string;
  fullImage: string;
  result: ExtractionResult | null;
  error: string;
  lastSaved: { total: number; category: string } | null;
  openCapture: () => void;
  closeCapture: () => void;
  resetCapture: () => void;
  selectFile: (file: File) => Promise<void>;
  startManual: () => void;
  retryExtract: () => Promise<void>;
  saveTx: (tx: Transaction) => Promise<void>;
  deleteTx: (id: string) => Promise<boolean>;
  deleteItem: (txId: string, itemIndex: number) => Promise<void>;
  saveBudget: (next: number | null) => Promise<void>;
  importTxs: (rows: Transaction[], mode: "merge" | "replace") => Promise<void>;
  logout: () => Promise<void>;
};

const FinanceContext = createContext<FinanceContextValue | null>(null);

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

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [txs, setTxs] = useState<Transaction[]>([]);
  const [budget, setBudget] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [captureOpen, setCaptureOpen] = useState(false);
  const [stage, setStage] = useState<CaptureStage>("idle");
  const [preview, setPreview] = useState("");
  const [fullImage, setFullImage] = useState("");
  const [result, setResult] = useState<ExtractionResult | null>(null);
  const [error, setError] = useState("");
  const [lastSaved, setLastSaved] = useState<{ total: number; category: string } | null>(null);

  const monthKey = currentMonthKey();
  const monthTxs = useMemo(() => filterByMonth(txs, monthKey), [txs, monthKey]);
  const monthSpent = grandTotal(monthTxs);
  const remaining = budget != null ? budget - monthSpent : null;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (isMockData()) {
        if (!cancelled) {
          setTxs(MOCK_TRANSACTIONS);
          setBudget(MOCK_BUDGET);
          setLoading(false);
        }
        return;
      }
      try {
        const [nextTxs, nextBudget] = await Promise.all([readTransactions(), readBudget()]);
        if (cancelled) return;
        setTxs(nextTxs);
        setBudget(nextBudget);
      } catch {
        if (!cancelled) setToast("Could not load your saved data.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const resetCapture = useCallback(() => {
    setStage("idle");
    setResult(null);
    setPreview("");
    setFullImage("");
    setError("");
  }, []);

  const openCapture = useCallback(() => {
    setCaptureOpen(true);
    resetCapture();
  }, [resetCapture]);

  const closeCapture = useCallback(() => {
    setCaptureOpen(false);
    resetCapture();
  }, [resetCapture]);

  const runExtraction = useCallback(async (image: string) => {
    setStage("extracting");
    setError("");
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "Something went wrong reading the receipt.");
        setStage("error");
        return;
      }
      setResult(data as ExtractionResult);
      setStage("review");
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
      setStage("error");
    }
  }, []);

  const selectFile = useCallback(
    async (file: File) => {
      setStage("extracting");
      setError("");
      try {
        const imageFile =
          file.type === "application/pdf" ? await pdfFirstPageToImage(file) : file;
        const { full, thumb } = await prepareImage(imageFile);
        setPreview(thumb);
        setFullImage(full);
        await runExtraction(full);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Couldn't read that file.");
        setStage("error");
      }
    },
    [runExtraction],
  );

  const startManual = useCallback(() => {
    setResult(BLANK_RESULT);
    setPreview("");
    setFullImage("");
    setError("");
    setStage("manual");
  }, []);

  const retryExtract = useCallback(async () => {
    if (fullImage) await runExtraction(fullImage);
  }, [fullImage, runExtraction]);

  const saveTx = useCallback(async (tx: Transaction) => {
    if (isMockData()) {
      setTxs((prev) => [tx, ...prev]);
      setLastSaved({ total: tx.total, category: tx.category });
      setResult(null);
      setPreview("");
      setFullImage("");
      setError("");
      setStage("saved");
      setToast(`Saved ${formatIDR(tx.total)} to ${tx.category}`);
      return;
    }
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tx),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast(data?.error ?? "Could not save expense.");
        return;
      }
      setTxs(Array.isArray(data.transactions) ? data.transactions : []);
      setLastSaved({ total: tx.total, category: tx.category });
      setResult(null);
      setPreview("");
      setFullImage("");
      setError("");
      setStage("saved");
      setToast(`Saved ${formatIDR(tx.total)} to ${tx.category}`);
    } catch {
      setToast("Could not save expense.");
    }
  }, []);

  const deleteTx = useCallback(async (id: string) => {
    if (isMockData()) {
      setTxs((prev) => prev.filter((t) => t.id !== id));
      setToast("Expense deleted");
      return true;
    }
    try {
      const res = await fetch(`/api/transactions?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setToast(data?.error ?? "Could not delete expense.");
        return false;
      }
      setTxs(Array.isArray(data.transactions) ? data.transactions : []);
      setToast("Expense deleted");
      return true;
    } catch {
      setToast("Could not delete expense.");
      return false;
    }
  }, []);

  const deleteItem = useCallback(async (txId: string, itemIndex: number) => {
    const tx = txs.find((t) => t.id === txId);
    if (!tx) return;
    const nextItems = tx.items.filter((_, i) => i !== itemIndex);
    if (isMockData()) {
      setTxs((prev) => prev.map((t) => (t.id === txId ? { ...t, items: nextItems } : t)));
      setToast("Item deleted");
      return;
    }
    try {
      const res = await fetch("/api/transactions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: txId, items: nextItems }),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast(data?.error ?? "Could not delete item.");
        return;
      }
      setTxs(Array.isArray(data.transactions) ? data.transactions : []);
      setToast("Item deleted");
    } catch {
      setToast("Could not delete item.");
    }
  }, [txs]);

  const saveBudget = useCallback(async (next: number | null) => {
    if (isMockData()) {
      setBudget(next);
      setToast(next == null ? "Budget removed" : "Budget saved");
      return;
    }
    try {
      const res = await fetch("/api/budget", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ monthlyTotal: next }),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast(data?.error ?? "Could not save budget.");
        return;
      }
      setBudget(typeof data.monthlyTotal === "number" ? data.monthlyTotal : null);
      setToast(next == null ? "Budget removed" : "Budget saved");
    } catch {
      setToast("Could not save budget.");
    }
  }, []);

  const importTxs = useCallback(async (rows: Transaction[], mode: "merge" | "replace") => {
    if (isMockData()) {
      setTxs((prev) => (mode === "replace" ? rows : [...rows, ...prev]));
      return;
    }
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, transactions: rows }),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast(data?.error ?? "Could not import expenses.");
        return;
      }
      setTxs(Array.isArray(data.transactions) ? data.transactions : []);
    } catch {
      setToast("Could not import expenses.");
    }
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/login");
  }, []);

  const value = useMemo<FinanceContextValue>(
    () => ({
      txs,
      budget,
      loading,
      toast,
      setToast,
      monthKey,
      monthTxs,
      monthSpent,
      remaining,
      captureOpen,
      stage,
      preview,
      fullImage,
      result,
      error,
      lastSaved,
      openCapture,
      closeCapture,
      resetCapture,
      selectFile,
      startManual,
      retryExtract,
      saveTx,
      deleteTx,
      deleteItem,
      saveBudget,
      importTxs,
      logout,
    }),
    [
      txs,
      budget,
      loading,
      toast,
      monthKey,
      monthTxs,
      monthSpent,
      remaining,
      captureOpen,
      stage,
      preview,
      fullImage,
      result,
      error,
      lastSaved,
      openCapture,
      closeCapture,
      resetCapture,
      selectFile,
      startManual,
      retryExtract,
      saveTx,
      deleteTx,
      deleteItem,
      saveBudget,
      importTxs,
      logout,
    ],
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance(): FinanceContextValue {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error("useFinance must be used within FinanceProvider");
  return ctx;
}
