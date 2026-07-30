"use client";

import { IconScan } from "@tabler/icons-react";
import { Skeleton } from "@/components/ui/skeleton";

type Props = { preview: string };

export function ProcessingState({ preview }: Props) {
  return (
    <div className="flex flex-col gap-6" role="status" aria-live="polite" aria-busy="true">
      <div className="flex items-center gap-2.5 text-sm font-medium text-primary">
        <IconScan size={18} stroke={1.6} className="motion-safe:animate-pulse" />
        <span>Reading your receipt…</span>
      </div>

      <div className="grid gap-6 sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-start lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10">
        <div className="relative mx-auto w-full max-w-36 overflow-hidden rounded-xl border bg-muted sm:mx-0 sm:max-w-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview}
            alt="Receipt being processed"
            className="block aspect-3/4 w-full object-cover"
          />
          <div className="receipt-scanline" aria-hidden />
        </div>

        <div className="flex flex-col gap-3 pt-1" aria-hidden>
          <Skeleton className="h-8 w-3/5 max-w-xs" />
          <div className="flex flex-wrap gap-3">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-5 w-24" />
          </div>
          <Skeleton className="h-px w-full max-w-md" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex max-w-md justify-between gap-4">
              <Skeleton className="h-4" style={{ width: `${58 - i * 8}%` }} />
              <Skeleton className="h-4 w-16 shrink-0" />
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        This usually takes a few seconds. Keep this tab open.
      </p>
    </div>
  );
}
