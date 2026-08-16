"use client";

import { ReceiptUploader } from "@/components/ReceiptUploader";
import { ProcessingState } from "@/components/ProcessingState";
import { ReviewCard } from "@/components/ReviewCard";
import { Button } from "@/components/Button";
import { AlertIcon, RefreshIcon, XIcon } from "@/components/icons";
import { useFinance } from "@/components/finance/FinanceProvider";

export function CaptureModal() {
  const {
    captureOpen,
    stage,
    preview,
    fullImage,
    result,
    error,
    closeCapture,
    selectFile,
    startManual,
    retryExtract,
    saveTx,
    resetCapture,
  } = useFinance();

  if (!captureOpen) return null;

  return (
    <div className="fixed inset-0 z-[var(--z-modal)] flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 bg-ink/40"
        onClick={closeCapture}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="capture-title"
        className="relative z-10 max-h-[92dvh] w-full overflow-y-auto rounded-t-[16px] border border-border bg-bg p-5 shadow-[0_16px_40px_-12px_rgba(10,13,20,0.28)] sm:max-w-lg sm:rounded-[16px] sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="capture-title" className="text-lg font-semibold tracking-[-0.32px] text-ink">
            {stage === "manual" ? "Add an expense" : "Add a receipt"}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={closeCapture}
            className="inline-flex size-8 items-center justify-center rounded-[8px] text-grey-400 transition-colors hover:bg-grey-25 hover:text-ink"
          >
            <XIcon size={18} />
          </button>
        </div>

        {stage === "idle" && (
          <ReceiptUploader onSelect={selectFile} onManual={startManual} />
        )}

        {stage === "extracting" && (
          <ProcessingState preview={preview || fullImage} />
        )}

        {stage === "review" && result && (
          <ReviewCard
            result={result}
            preview={preview || fullImage}
            onSave={saveTx}
            onRetake={resetCapture}
          />
        )}

        {stage === "manual" && result && (
          <ReviewCard
            result={result}
            preview=""
            onSave={saveTx}
            onRetake={resetCapture}
            manual
          />
        )}

        {stage === "error" && (
          <div className="flex flex-col items-center gap-5 py-6 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-error-0 text-danger">
              <AlertIcon size={24} />
            </span>
            <div className="space-y-1.5">
              <p className="text-lg font-semibold tracking-tight text-ink">
                We couldn&apos;t read that one
              </p>
              <p className="mx-auto max-w-[44ch] text-sm leading-relaxed text-muted">
                {error}
              </p>
            </div>
            <div className="flex flex-col-reverse gap-2.5 sm:flex-row">
              <Button variant="secondary" size="sm" onClick={resetCapture}>
                Choose another photo
              </Button>
              {fullImage && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={retryExtract}
                  leftIcon={<RefreshIcon size={16} />}
                >
                  Try again
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
