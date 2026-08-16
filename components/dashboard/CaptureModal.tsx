"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/Button";
import { SnapCamera } from "@/components/dashboard/SnapCamera";
import { SnapReview } from "@/components/dashboard/SnapReview";
import { useFinance } from "@/components/finance/FinanceProvider";
import {
  AlertIcon,
  CameraIcon,
  PlusIcon,
  RefreshIcon,
  UploadIcon,
  XIcon,
} from "@/components/icons";
import { formatIDR } from "@/lib/format";

function Bone({ className }: { className?: string }) {
  return (
    <div
      className={`bg-linear-to-r from-[rgba(223,225,230,0.7)] from-4% via-[rgba(243,244,246,0.7)] via-42% to-[rgba(248,249,251,0.7)] ${className ?? ""}`}
    />
  );
}

export function CaptureModal() {
  const {
    captureOpen,
    stage,
    preview,
    fullImage,
    result,
    error,
    lastSaved,
    closeCapture,
    selectFile,
    startManual,
    retryExtract,
    saveTx,
    resetCapture,
  } = useFinance();
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);

  if (!captureOpen) return null;

  function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (file) selectFile(file);
  }

  return (
    <div className="fixed inset-0 z-[var(--z-modal)] flex items-end justify-center sm:items-center">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-ink/40" onClick={closeCapture} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="capture-title"
        className="relative z-10 max-h-[92dvh] w-full overflow-y-auto rounded-t-[16px] border border-solid border-border bg-bg p-5 shadow-[0_16px_40px_-12px_rgba(10,13,20,0.28)] sm:max-w-lg sm:rounded-[16px] sm:p-6 lg:max-w-2xl"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="capture-title" className="text-lg font-semibold tracking-[-0.32px] text-ink">
            {stage === "manual" ? "Add an expense" : "Add a receipt"}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={closeCapture}
            className="inline-flex size-8 items-center justify-center rounded-[8px] text-grey-400 hover:bg-grey-25 hover:text-ink"
          >
            <XIcon size={18} />
          </button>
        </div>

        {stage === "idle" && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleFiles(e.dataTransfer.files);
            }}
            className={`flex flex-col items-center gap-4 overflow-clip rounded-[12px] border border-solid p-6 text-center ${
              dragging ? "border-primary bg-primary-soft" : "border-border bg-bg"
            }`}
          >
            <p className="text-base font-semibold tracking-[-0.32px] text-ink">Photograph a receipt</p>
            <p className="max-w-[40ch] text-sm tracking-[0.28px] text-muted">
              We read the merchant, date, total, and items — you just confirm.
            </p>
            <div className="flex w-full flex-col gap-2 sm:flex-row">
              <Button
                variant="primary"
                size="sm"
                className="flex-1"
                leftIcon={<CameraIcon size={16} />}
                onClick={() => setCameraOpen(true)}
              >
                Take photo
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="flex-1"
                leftIcon={<UploadIcon size={16} />}
                onClick={() => fileRef.current?.click()}
              >
                Image or PDF
              </Button>
            </div>
            <button
              type="button"
              onClick={startManual}
              className="inline-flex items-center gap-1.5 text-sm font-medium tracking-[0.28px] text-grey-400 hover:text-ink"
            >
              <PlusIcon size={16} />
              Enter manually instead
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*,application/pdf"
              className="sr-only"
              onChange={(e) => {
                handleFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </div>
        )}

        {stage === "extracting" && (
          <div className="flex flex-col gap-4">
            {(preview || fullImage) && (
              <img src={preview || fullImage} alt="" className="h-40 w-full rounded-[8px] object-cover" />
            )}
            <Bone className="h-[21px] w-[180px] rounded-[6px]" />
            <Bone className="h-[31px] w-full rounded-[10px]" />
            <p className="text-sm tracking-[0.28px] text-muted">Reading the receipt…</p>
          </div>
        )}

        {stage === "review" && result && (
          <SnapReview
            key={`${result.merchant}-${result.total}-${result.date}`}
            result={result}
            preview={preview || fullImage}
            onSave={saveTx}
            onRetake={resetCapture}
          />
        )}

        {stage === "manual" && result && (
          <SnapReview result={result} preview="" onSave={saveTx} onRetake={resetCapture} manual />
        )}

        {stage === "error" && (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <span className="inline-flex size-12 items-center justify-center rounded-[12px] bg-error-0 text-danger">
              <AlertIcon size={24} />
            </span>
            <p className="text-lg font-semibold tracking-[-0.32px] text-ink">We couldn&apos;t read that one</p>
            <p className="max-w-[44ch] text-sm tracking-[0.28px] text-muted">{error}</p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Button variant="secondary" size="sm" onClick={resetCapture}>
                Choose another photo
              </Button>
              {fullImage && (
                <Button variant="primary" size="sm" onClick={retryExtract} leftIcon={<RefreshIcon size={16} />}>
                  Try again
                </Button>
              )}
            </div>
          </div>
        )}

        {stage === "saved" && lastSaved && (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <p className="text-lg font-semibold tracking-[-0.32px] text-ink">Receipt saved</p>
            <p className="nums text-sm tracking-[0.28px] text-muted">
              {formatIDR(lastSaved.total)} · {lastSaved.category}
            </p>
            <div className="flex w-full flex-col gap-2 sm:flex-row">
              <Button variant="primary" size="sm" className="flex-1" onClick={resetCapture}>
                Add another
              </Button>
              <Button variant="secondary" size="sm" className="flex-1" onClick={closeCapture}>
                Done
              </Button>
            </div>
          </div>
        )}
      </div>

      {cameraOpen && (
        <SnapCamera
          onCapture={(file) => {
            setCameraOpen(false);
            selectFile(file);
          }}
          onClose={() => setCameraOpen(false)}
        />
      )}
    </div>
  );
}
