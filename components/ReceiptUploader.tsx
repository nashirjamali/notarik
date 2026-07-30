"use client";

import { useRef, useState } from "react";
import {
  IconCamera,
  IconFileUpload,
  IconPlus,
  IconReceipt,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CameraCapture } from "./CameraCapture";

type Props = {
  onSelect: (file: File) => void;
  onManual: () => void;
  disabled?: boolean;
};

export function ReceiptUploader({ onSelect, onManual, disabled }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);

  function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (file) onSelect(file);
  }

  function openFilePicker() {
    if (!disabled) fileRef.current?.click();
  }

  return (
    <div className="flex flex-col gap-6">
      <div
        role="region"
        aria-label="Upload receipt"
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if (disabled) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openFilePicker();
          }
        }}
        className={cn(
          "rounded-2xl border border-dashed bg-card px-5 py-8 outline-none transition-colors duration-200 ease-out sm:px-8 sm:py-10",
          "focus-visible:ring-3 focus-visible:ring-ring/30",
          "lg:flex lg:items-center lg:justify-between lg:gap-10 lg:text-left",
          dragging ? "border-primary bg-primary/5" : "border-border",
          disabled && "pointer-events-none opacity-50",
        )}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!disabled) handleFiles(e.dataTransfer.files);
        }}
      >
        <div className="flex flex-col items-center gap-5 text-center lg:flex-row lg:items-start lg:text-left">
          <span
            className="grid size-12 shrink-0 place-items-center rounded-2xl bg-muted text-primary"
            aria-hidden
          >
            <IconReceipt size={24} stroke={1.6} />
          </span>

          <div className="space-y-1.5">
            <p className="font-medium text-foreground">Snap a receipt, skip the typing</p>
            <p className="max-w-prose text-pretty text-sm leading-relaxed text-muted-foreground">
              Take a photo, or upload an image or PDF. We&apos;ll read the merchant, date,
              total, and items — you just confirm.
            </p>
            <p className="hidden text-xs text-muted-foreground lg:block">
              or drag &amp; drop an image or PDF here
            </p>
          </div>
        </div>

        <div className="mt-6 flex w-full flex-col gap-2.5 sm:flex-row lg:mt-0 lg:w-auto lg:min-w-[18rem] lg:shrink-0">
          <Button
            disabled={disabled}
            onClick={() => setCameraOpen(true)}
            className="min-h-11 flex-1"
          >
            <IconCamera size={18} stroke={1.6} />
            Take photo
          </Button>
          <Button
            variant="outline"
            disabled={disabled}
            onClick={openFilePicker}
            className="min-h-11 flex-1"
          >
            <IconFileUpload size={18} stroke={1.6} />
            Image or PDF
          </Button>
        </div>

        <p className="mt-4 text-center text-xs text-muted-foreground lg:hidden">
          or drag &amp; drop an image or PDF here
        </p>
      </div>

      <div className="flex justify-center lg:justify-start">
        <Button variant="ghost" disabled={disabled} onClick={onManual} className="min-h-11">
          <IconPlus size={16} stroke={1.6} />
          Enter manually instead
        </Button>
      </div>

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

      <CameraCapture
        open={cameraOpen}
        onOpenChange={setCameraOpen}
        onCapture={(file) => {
          setCameraOpen(false);
          onSelect(file);
        }}
      />
    </div>
  );
}
