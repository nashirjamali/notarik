"use client";

import { cn } from "@/lib/utils";

export type FlowPhase = "capture" | "read" | "confirm";

const STEPS: { id: FlowPhase; label: string }[] = [
  { id: "capture", label: "Capture" },
  { id: "read", label: "Read" },
  { id: "confirm", label: "Confirm" },
];

export function FlowStepper({ phase }: { phase: FlowPhase }) {
  const activeIndex = STEPS.findIndex((s) => s.id === phase);

  return (
    <ol className="flex items-center gap-2" aria-label="Progress">
      {STEPS.map((step, index) => {
        const done = index < activeIndex;
        const active = index === activeIndex;
        return (
          <li
            key={step.id}
            className="flex items-center gap-2"
            aria-current={active ? "step" : undefined}
          >
            {index > 0 && (
              <span
                className={cn("hidden h-px w-6 sm:block", done ? "bg-primary" : "bg-border")}
                aria-hidden
              />
            )}
            <span
              className={cn(
                "flex items-center gap-1.5 text-xs font-medium",
                active && "text-foreground",
                !active && done && "text-primary",
                !active && !done && "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "grid size-5 place-items-center rounded-full text-[10px] leading-none",
                  active && "bg-primary text-primary-foreground",
                  !active && done && "bg-primary/15 text-primary",
                  !active && !done && "bg-muted text-muted-foreground",
                )}
                aria-hidden
              >
                {done ? "✓" : index + 1}
              </span>
              <span className="hidden sm:inline">{step.label}</span>
              <span className="sr-only sm:hidden">{step.label}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
