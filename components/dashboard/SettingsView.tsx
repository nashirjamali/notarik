"use client";

import { useRef, useState, useEffect } from "react";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { useFinance } from "@/components/finance/FinanceProvider";
import { AlertIcon, RefreshIcon, UploadIcon } from "@/components/icons";
import { exportTransactions, readSpreadsheet } from "@/lib/excel";
import { formatAmount, parseAmount, todayISO } from "@/lib/format";
import { newId } from "@/lib/id";
import type { ImportedRow } from "@/lib/importer";
import { currentMonthKey, monthLabel } from "@/lib/recap";
import type { Transaction } from "@/lib/types";

type ImportMode = "merge" | "replace";
type Phase =
  | { kind: "idle" }
  | { kind: "working" }
  | { kind: "review"; rows: Transaction[]; skipped: number }
  | { kind: "error"; message: string };

function toTransaction(r: ImportedRow): Transaction {
  return {
    id: newId(),
    merchant: r.merchant ?? "Imported expense",
    date: r.date ?? todayISO(),
    total: r.total ?? 0,
    currency: "IDR",
    category: r.category,
    items: r.items,
    createdAt: new Date().toISOString(),
  };
}

export function SettingsView() {
  const { txs, budget, saveBudget, importTxs, setToast, logout } = useFinance();
  const monthKey = currentMonthKey();
  const [draft, setDraft] = useState(budget != null ? String(budget) : "");
  const value = parseAmount(draft);
  const inputRef = useRef<HTMLInputElement>(null);
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });

  useEffect(() => {
    setDraft(budget != null ? String(budget) : "");
  }, [budget]);

  function handleExport() {
    if (txs.length === 0) return;
    exportTransactions(txs);
    setToast(`Exported ${txs.length} expense${txs.length > 1 ? "s" : ""}`);
  }

  async function handleFile(file: File) {
    setPhase({ kind: "working" });
    try {
      const { rows } = await readSpreadsheet(file);
      const res = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPhase({ kind: "error", message: data?.error ?? "Import failed." });
        return;
      }
      const mapped = (data.imported as ImportedRow[]).map(toTransaction);
      if (mapped.length === 0) {
        setPhase({
          kind: "error",
          message: "No expenses found in that file. Check it lists an amount per row.",
        });
        return;
      }
      setPhase({ kind: "review", rows: mapped, skipped: data.skipped ?? 0 });
    } catch (e) {
      setPhase({
        kind: "error",
        message: e instanceof Error ? e.message : "Couldn't read that file. Try .xlsx or .csv.",
      });
    }
  }

  function apply(mode: ImportMode) {
    if (phase.kind !== "review") return;
    importTxs(phase.rows, mode);
    const n = phase.rows.length;
    setToast(
      mode === "replace"
        ? `Replaced with ${n} imported expense${n > 1 ? "s" : ""}`
        : `Added ${n} imported expense${n > 1 ? "s" : ""}`,
    );
    setPhase({ kind: "idle" });
  }

  return (
    <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-2 lg:gap-5">
      <div className="flex min-h-0 flex-col gap-4">
      <section className="rounded-[12px] border border-solid border-border bg-bg p-5">
        <h2 className="text-sm font-semibold tracking-[0.28px] text-ink">Account</h2>
        <p className="mt-1 text-sm leading-relaxed tracking-[0.28px] text-muted">
          You&apos;re signed in to this Notarik workspace. Receipts and the monthly budget are stored
          in the database.
        </p>
        <div className="mt-4">
          <Button variant="secondary" size="sm" onClick={logout}>
            Sign out
          </Button>
        </div>
      </section>

      <section className="flex min-h-0 flex-1 flex-col rounded-[12px] border border-solid border-border bg-bg p-5">
        <h2 className="text-sm font-semibold tracking-[0.28px] text-ink">Monthly budget</h2>
        <p className="mt-1 text-sm tracking-[0.28px] text-muted">
          One total limit for {monthLabel(monthKey)}. Categories stay for visibility only.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <Input
            label="Total to spend this month"
            inputMode="numeric"
            value={value != null ? formatAmount(value) : ""}
            onChange={(e) => setDraft(e.target.value.replace(/[^\d]/g, ""))}
            placeholder="3.500.000"
            leftIcon={<span className="text-sm font-semibold text-grey-400">Rp</span>}
          />
          <Button
            variant="primary"
            size="sm"
            disabled={value == null || value <= 0}
            onClick={() => saveBudget(value)}
          >
            Save budget
          </Button>
        </div>
        {budget != null && (
          <button
            type="button"
            onClick={() => {
              setDraft("");
              saveBudget(null);
            }}
            className="mt-3 text-sm font-medium tracking-[0.28px] text-grey-400 hover:text-danger"
          >
            Remove budget
          </button>
        )}
      </section>
      </div>

      <section className="flex min-h-0 flex-col overflow-auto rounded-[12px] border border-solid border-border bg-bg p-5">
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            e.target.value = "";
          }}
        />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold tracking-[0.28px] text-ink">Backup & restore</h2>
            <p className="mt-0.5 max-w-[48ch] text-xs leading-relaxed tracking-[0.24px] text-muted">
              Save a spreadsheet copy, or import one in any layout — the importer reads the columns
              for you.
            </p>
          </div>
          {phase.kind === "working" ? (
            <p className="inline-flex shrink-0 items-center gap-2 text-sm tracking-[0.28px] text-muted">
              <RefreshIcon size={16} className="animate-spin" />
              Reading your file…
            </p>
          ) : (
            <div className="flex shrink-0 gap-2">
              <Button variant="secondary" size="sm" onClick={handleExport} disabled={txs.length === 0}>
                Export
              </Button>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<UploadIcon size={16} />}
                onClick={() => inputRef.current?.click()}
              >
                Import
              </Button>
            </div>
          )}
        </div>

        {phase.kind === "review" && (
          <div className="mt-5 rounded-[12px] border border-solid border-border bg-grey-25 p-4">
            <p className="text-sm tracking-[0.28px] text-ink">
              Found{" "}
              <span className="font-semibold">
                {phase.rows.length} expense{phase.rows.length > 1 ? "s" : ""}
              </span>{" "}
              in that file
              {phase.skipped > 0 && (
                <span className="text-muted">
                  {" "}
                  · {phase.skipped} row{phase.skipped > 1 ? "s" : ""} skipped
                </span>
              )}
              .
            </p>
            <p className="mt-1 text-xs tracking-[0.24px] text-muted">
              {txs.length > 0
                ? "Add them to your current expenses, or replace everything with this file?"
                : "Add them to your expenses?"}
            </p>
            <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="secondary" size="sm" onClick={() => setPhase({ kind: "idle" })}>
                Cancel
              </Button>
              {txs.length > 0 && (
                <Button variant="secondary" size="sm" className="text-danger" onClick={() => apply("replace")}>
                  Replace all
                </Button>
              )}
              <Button variant="primary" size="sm" onClick={() => apply("merge")}>
                {txs.length > 0 ? "Add to existing" : "Import"}
              </Button>
            </div>
          </div>
        )}

        {phase.kind === "error" && (
          <div className="mt-5 flex items-start gap-2.5 rounded-[12px] border border-solid border-border bg-error-0 p-3.5 text-sm text-ink">
            <span className="mt-0.5 shrink-0 text-danger">
              <AlertIcon size={16} />
            </span>
            <div className="flex-1">
              <p className="leading-relaxed tracking-[0.28px]">{phase.message}</p>
              <button
                type="button"
                onClick={() => setPhase({ kind: "idle" })}
                className="mt-1.5 text-xs font-medium tracking-[0.24px] text-muted hover:text-ink"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
