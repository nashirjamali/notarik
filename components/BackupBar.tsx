"use client";

import { useRef, useState } from "react";
import { IconAlertTriangle, IconLoader2, IconUpload } from "@tabler/icons-react";
import { exportTransactions, readSpreadsheet } from "@/lib/excel";
import type { ImportedRow } from "@/lib/importer";
import { todayISO } from "@/lib/format";
import { newId } from "@/lib/id";
import type { Transaction } from "@/lib/types";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type ImportMode = "merge" | "replace";

type Props = {
  txs: Transaction[];
  onApply: (rows: Transaction[], mode: ImportMode) => void;
  onToast: (message: string) => void;
};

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

export function BackupBar({ txs, onApply, onToast }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [phase, setPhase] = useState<Phase>({ kind: "idle" });

  function handleExport() {
    if (txs.length === 0) return;
    exportTransactions(txs);
    onToast(`Exported ${txs.length} expense${txs.length > 1 ? "s" : ""}`);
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
        message:
          e instanceof Error ? e.message : "Couldn't read that file. Try .xlsx or .csv.",
      });
    }
  }

  function apply(mode: ImportMode) {
    if (phase.kind !== "review") return;
    onApply(phase.rows, mode);
    const n = phase.rows.length;
    onToast(
      mode === "replace"
        ? `Replaced with ${n} imported expense${n > 1 ? "s" : ""}`
        : `Added ${n} imported expense${n > 1 ? "s" : ""}`,
    );
    setPhase({ kind: "idle" });
  }

  return (
    <Card className="bg-muted/30 shadow-none ring-1 ring-foreground/5">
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

      <CardHeader className="flex-row items-center justify-between gap-4">
        <div>
          <CardTitle className="text-sm font-medium">Backup &amp; restore</CardTitle>
          <CardDescription className="max-w-[48ch]">
            Save a spreadsheet copy, or import one in any layout — the importer
            reads the columns for you.
          </CardDescription>
        </div>

        {phase.kind === "working" ? (
          <p className="inline-flex shrink-0 items-center gap-2 text-sm text-muted-foreground">
            <IconLoader2 size={16} className="animate-spin" />
            Reading your file…
          </p>
        ) : (
          <div className="flex shrink-0 gap-2.5">
            <Button
              variant="outline"
              onClick={handleExport}
              disabled={txs.length === 0}
            >
              Export
            </Button>
            <Button variant="outline" onClick={() => inputRef.current?.click()}>
              <IconUpload size={16} />
              Import
            </Button>
          </div>
        )}
      </CardHeader>

      {phase.kind === "review" && (
        <CardContent>
          <Card className="shadow-none ring-1 ring-foreground/5">
            <CardContent className="pt-6">
              <p className="text-sm">
                Found{" "}
                <span className="font-medium">
                  {phase.rows.length} expense{phase.rows.length > 1 ? "s" : ""}
                </span>{" "}
                in that file
                {phase.skipped > 0 && (
                  <span className="text-muted-foreground">
                    {" "}
                    · {phase.skipped} row{phase.skipped > 1 ? "s" : ""} skipped
                  </span>
                )}
                .
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {txs.length > 0
                  ? "Add them to your current expenses, or replace everything with this file?"
                  : "Add them to your expenses?"}
              </p>
              <div className="mt-4 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
                <Button variant="ghost" onClick={() => setPhase({ kind: "idle" })}>
                  Cancel
                </Button>
                {txs.length > 0 && (
                  <Button variant="destructive" onClick={() => apply("replace")}>
                    Replace all
                  </Button>
                )}
                <Button onClick={() => apply("merge")}>
                  {txs.length > 0 ? "Add to existing" : "Import"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </CardContent>
      )}

      {phase.kind === "error" && (
        <CardContent>
          <Alert variant="destructive">
            <IconAlertTriangle />
            <AlertDescription>
              <p className="leading-relaxed">{phase.message}</p>
              <Button
                type="button"
                variant="link"
                size="xs"
                onClick={() => setPhase({ kind: "idle" })}
                className="mt-1.5 h-auto p-0"
              >
                Dismiss
              </Button>
            </AlertDescription>
          </Alert>
        </CardContent>
      )}
    </Card>
  );
}
