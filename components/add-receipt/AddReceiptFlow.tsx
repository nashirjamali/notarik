"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IconAlertTriangle, IconLoader2, IconRefresh } from "@tabler/icons-react";
import { toast } from "sonner";
import type { ExtractionResult, Transaction } from "@/lib/types";
import { prepareImage } from "@/lib/image";
import { pdfFirstPageToImage } from "@/lib/pdf";
import { formatIDR } from "@/lib/format";
import { DASHBOARD_ROUTES } from "@/lib/dashboard-routes";
import { useExpenses } from "@/components/dashboard/ExpensesProvider";
import { CameraCapture } from "@/components/CameraCapture";
import { BackupBar } from "@/components/BackupBar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { CaptureMethods } from "./CaptureMethods";
import { ExpenseComposer } from "./ExpenseComposer";
import { FlowStepper, type FlowPhase } from "./FlowStepper";
import { ReadingReceipt } from "./ReadingReceipt";
import { WorkbenchEmpty } from "./WorkbenchEmpty";

type Mode = "idle" | "reading" | "compose" | "manual" | "failed";

const BLANK: ExtractionResult = {
  merchant: null,
  date: null,
  total: null,
  currency: "IDR",
  category: "Other",
  items: [],
};

function phaseFor(mode: Mode): FlowPhase {
  if (mode === "idle") return "capture";
  if (mode === "reading" || mode === "failed") return "read";
  return "confirm";
}

export function AddReceiptFlow() {
  const router = useRouter();
  const { transactions, saveTransaction, importTransactions } = useExpenses();
  const [mode, setMode] = useState<Mode>("idle");
  const [preview, setPreview] = useState("");
  const [fullImage, setFullImage] = useState("");
  const [result, setResult] = useState<ExtractionResult | null>(null);
  const [error, setError] = useState("");
  const [retrying, setRetrying] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);

  const busy = mode === "reading" || retrying;
  const phase = phaseFor(mode);
  const captureDisabled = busy || mode === "compose" || mode === "manual";
  const captureDisabledReason = busy
    ? "Reading your receipt — hang tight."
    : mode === "compose" || mode === "manual"
      ? "Finish or discard the draft before starting a new capture."
      : undefined;

  async function extract(image: string) {
    setMode("reading");
    setError("");
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? "Could not read that receipt.");
        setMode("failed");
        return;
      }
      setResult(data as ExtractionResult);
      setMode("compose");
    } catch {
      setError("Could not reach the server. Check your connection.");
      setMode("failed");
    }
  }

  async function ingest(file: File) {
    setError("");
    try {
      const imageFile =
        file.type === "application/pdf" ? await pdfFirstPageToImage(file) : file;
      const { full, thumb } = await prepareImage(imageFile);
      setPreview(thumb);
      setFullImage(full);
      await extract(full);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not open that file.");
      setMode("failed");
    }
  }

  function startManual() {
    setResult(BLANK);
    setPreview("");
    setFullImage("");
    setError("");
    setMode("manual");
  }

  function discard() {
    setMode("idle");
    setResult(null);
    setPreview("");
    setFullImage("");
    setError("");
    setRetrying(false);
  }

  async function save(tx: Transaction) {
    const ok = await saveTransaction(tx);
    if (!ok) return;
    discard();
    toast.success(`Saved ${formatIDR(tx.total)} to ${tx.category}`);
    router.push(DASHBOARD_ROUTES.dashboard);
  }

  async function retry() {
    if (!fullImage || retrying) return;
    setRetrying(true);
    try {
      await extract(fullImage);
    } finally {
      setRetrying(false);
    }
  }

  return (
    <div className="flex w-full flex-col gap-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-balance text-2xl font-semibold tracking-tight">Log expense</h1>
          <p className="mt-1 max-w-prose text-pretty text-sm text-muted-foreground">
            Capture a receipt, review the draft, save it to your ledger.
          </p>
        </div>
        <FlowStepper phase={phase} />
      </header>

      <p className="sr-only" aria-live="polite">
        {mode === "idle" && "Ready to capture a receipt."}
        {mode === "reading" && "Reading receipt."}
        {mode === "compose" && "Review the extracted expense."}
        {mode === "manual" && "Enter expense details manually."}
        {mode === "failed" && "Could not read the receipt."}
      </p>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-8">
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <CaptureMethods
            disabled={captureDisabled}
            disabledReason={captureDisabledReason}
            onCamera={() => setCameraOpen(true)}
            onManual={startManual}
            onFileSelect={ingest}
          />
        </aside>

        <section
          aria-label="Expense workbench"
          className="flex min-h-[22rem] flex-col overflow-hidden rounded-3xl border border-border bg-card"
        >
          <div
            key={mode}
            className="flex flex-1 flex-col motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200"
          >
          {mode === "idle" && <WorkbenchEmpty />}

          {mode === "reading" && <ReadingReceipt preview={preview || fullImage} />}

          {mode === "failed" && (
            <div className="flex h-full min-h-[20rem] flex-col justify-center gap-6 p-6 sm:p-8">
              <Alert variant="destructive">
                <IconAlertTriangle stroke={1.6} />
                <AlertDescription className="text-foreground">{error}</AlertDescription>
              </Alert>
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Button variant="ghost" onClick={startManual}>
                  Type manually
                </Button>
                <Button variant="outline" onClick={discard}>
                  Start over
                </Button>
                {fullImage && (
                  <Button onClick={retry} disabled={retrying}>
                    {retrying ? (
                      <IconLoader2 size={18} stroke={1.6} className="animate-spin" />
                    ) : (
                      <IconRefresh size={18} stroke={1.6} />
                    )}
                    Retry read
                  </Button>
                )}
              </div>
            </div>
          )}

          {(mode === "compose" || mode === "manual") && result && (
            <ExpenseComposer
              result={result}
              preview={preview || fullImage}
              manual={mode === "manual"}
              onSave={save}
              onDiscard={discard}
            />
          )}
          </div>
        </section>
      </div>

      {mode === "idle" && transactions.length === 0 && (
        <section className="border-t border-border pt-10" aria-labelledby="import-block">
          <h2 id="import-block" className="mb-1 text-sm font-medium">
            Bulk import
          </h2>
          <p className="mb-6 text-sm text-muted-foreground">
            Have an existing spreadsheet? Import it instead of scanning one receipt at a time.
          </p>
          <BackupBar txs={transactions} onApply={importTransactions} onToast={toast.success} />
        </section>
      )}

      <CameraCapture
        open={cameraOpen}
        onOpenChange={setCameraOpen}
        onCapture={(file) => {
          setCameraOpen(false);
          ingest(file);
        }}
      />
    </div>
  );
}
