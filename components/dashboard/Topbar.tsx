"use client";

import { IconMenu2, IconX } from "@tabler/icons-react";
import { formatIDR } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type TopbarProps = {
  expenseCount: number;
  total: number;
  navOpen: boolean;
  onToggleNav: () => void;
};

export function Topbar({ expenseCount, total, navOpen, onToggleNav }: TopbarProps) {
  return (
    <header
      className={cn(
        "sticky top-0 h-14 border-b border-border bg-card lg:hidden",
        navOpen ? "z-[calc(var(--z-modal)+1)]" : "z-[var(--z-sticky)]",
      )}
    >
      <div className="flex h-full items-center justify-between gap-3 px-4">
        <div className="flex min-w-0 items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-expanded={navOpen}
            aria-label={navOpen ? "Close navigation" : "Open navigation"}
            onClick={onToggleNav}
          >
            {navOpen ? <IconX size={20} stroke={1.6} /> : <IconMenu2 size={20} stroke={1.6} />}
          </Button>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-tight">Notarik</p>
            {expenseCount > 0 && (
              <p className="nums truncate text-xs text-muted-foreground">
                {formatIDR(total)} · {expenseCount} expense{expenseCount > 1 ? "s" : ""}
              </p>
            )}
          </div>
        </div>
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-sm font-semibold leading-none text-primary-foreground">
          N
        </span>
      </div>
    </header>
  );
}
