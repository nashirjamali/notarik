"use client";

import { IconReceipt } from "@tabler/icons-react";

export function WorkbenchEmpty() {
  return (
    <div className="flex h-full min-h-[20rem] flex-col items-center justify-center gap-4 p-8 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-muted text-muted-foreground">
        <IconReceipt size={28} stroke={1.6} />
      </span>
      <div className="max-w-sm space-y-1">
        <p className="text-sm font-medium text-foreground">Your receipt shows up here</p>
        <p className="text-pretty text-sm leading-relaxed text-muted-foreground">
          Choose a capture method to start. We&apos;ll read the slip and hand you a draft
          expense to confirm.
        </p>
      </div>
    </div>
  );
}
