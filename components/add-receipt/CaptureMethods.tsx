"use client";

import { useRef } from "react";
import {
  IconCamera,
  IconChevronRight,
  IconFileText,
  IconPencil,
} from "@tabler/icons-react";
import type { TablerIcon } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

type CaptureMethod = {
  id: string;
  label: string;
  description: string;
  icon: TablerIcon;
  onClick: () => void;
  disabled?: boolean;
};

type Props = {
  onCamera: () => void;
  onManual: () => void;
  disabled?: boolean;
  disabledReason?: string;
  onFileSelect: (file: File) => void;
};

export function CaptureMethods({
  onCamera,
  onManual,
  disabled,
  disabledReason,
  onFileSelect,
}: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  const methods: CaptureMethod[] = [
    {
      id: "camera",
      label: "Use camera",
      description: "Snap the receipt in the moment",
      icon: IconCamera,
      onClick: onCamera,
      disabled,
    },
    {
      id: "upload",
      label: "Upload file",
      description: "Photo or PDF from your device",
      icon: IconFileText,
      onClick: () => fileRef.current?.click(),
      disabled,
    },
    {
      id: "manual",
      label: "Type it in",
      description: "No receipt? Enter details yourself",
      icon: IconPencil,
      onClick: onManual,
      disabled,
    },
  ];

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-foreground">Capture</p>
      {disabled && disabledReason && (
        <p className="text-pretty text-xs leading-relaxed text-muted-foreground">
          {disabledReason}
        </p>
      )}
      <nav aria-label="How to log this expense">
        <ul className="flex flex-col gap-2">
          {methods.map((method) => (
            <li key={method.id}>
              <button
                type="button"
                disabled={method.disabled}
                onClick={method.onClick}
                className={cn(
                  "group flex min-h-11 w-full items-center gap-3 rounded-2xl bg-card px-4 py-3 text-left transition-colors duration-200 ease-out",
                  "hover:bg-muted/60 active:bg-muted/80",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30",
                  "disabled:pointer-events-none disabled:opacity-50",
                )}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-foreground transition-colors group-hover:bg-background">
                  <method.icon size={20} stroke={1.6} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-foreground">{method.label}</span>
                  <span className="block text-xs text-muted-foreground">{method.description}</span>
                </span>
                <IconChevronRight
                  size={18}
                  stroke={1.6}
                  className="shrink-0 text-muted-foreground"
                  aria-hidden
                />
              </button>
            </li>
          ))}
        </ul>

        <input
          ref={fileRef}
          type="file"
          accept="image/*,application/pdf"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFileSelect(file);
            e.target.value = "";
          }}
        />
      </nav>
    </div>
  );
}
