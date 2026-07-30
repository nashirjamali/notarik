"use client";

import { IconLoader2 } from "@tabler/icons-react";

type Props = {
  preview: string;
};

export function ReadingReceipt({ preview }: Props) {
  return (
    <div
      className="flex h-full min-h-[20rem] flex-col items-center justify-center gap-6 p-6 sm:p-8"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      {preview ? (
        <div className="relative">
          <div className="absolute -inset-3 rounded-2xl border-2 border-primary/30 motion-safe:animate-pulse motion-reduce:border-primary/20 motion-reduce:animate-none" />
          <div className="relative overflow-hidden rounded-xl border bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Receipt being read"
              className="block aspect-3/4 w-40 object-cover sm:w-48"
            />
          </div>
        </div>
      ) : (
        <div className="grid size-20 place-items-center rounded-xl border bg-muted">
          <IconLoader2 size={28} stroke={1.6} className="animate-spin text-primary" />
        </div>
      )}

      <div className="flex items-center gap-2 text-sm font-medium text-foreground">
        <IconLoader2 size={18} stroke={1.6} className="animate-spin text-primary" />
        <span>Pulling out merchant, date, and total…</span>
      </div>

      <p className="max-w-xs text-pretty text-center text-xs text-muted-foreground">
        Usually a few seconds. Keep this tab open.
      </p>
    </div>
  );
}
