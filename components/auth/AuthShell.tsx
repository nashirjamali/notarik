import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { label: "Groceries", className: "bg-cat-groceries" },
  { label: "Dining", className: "bg-cat-dining" },
  { label: "Transport", className: "bg-cat-transport" },
  { label: "Shopping", className: "bg-cat-shopping" },
  { label: "Bills", className: "bg-cat-bills" },
  { label: "Other", className: "bg-cat-other" },
] as const;

function BrandMark({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-base font-semibold leading-none text-primary-foreground">
        N
      </span>
      <span className="text-base font-semibold tracking-tight text-foreground">Notarik</span>
    </Link>
  );
}

function MarketingAside() {
  return (
    <aside className="relative hidden flex-col justify-between overflow-hidden bg-surface p-10 lg:flex lg:p-12">
      <BrandMark />
      <div className="max-w-md space-y-6">
        <h1 className="text-[1.75rem] font-semibold leading-tight tracking-tight text-foreground text-balance">
          Receipts to expenses, no typing
        </h1>
        <p className="max-w-[38ch] text-[0.9375rem] leading-relaxed text-muted-foreground text-pretty">
          Photograph a receipt. Notarik reads it, categorizes it, and updates your recap — so you
          can track spending without the spreadsheet chore.
        </p>
        <div className="flex flex-wrap items-center gap-2 pt-1" aria-hidden>
          {CATEGORIES.map((cat) => (
            <span
              key={cat.label}
              className={cn("size-2.5 rounded-full", cat.className)}
              title={cat.label}
            />
          ))}
        </div>
      </div>
      <p className="text-sm text-muted-foreground">Your data stays yours. Sign in to sync across devices.</p>
    </aside>
  );
}

type AuthShellProps = {
  children: ReactNode;
  title: string;
  description: string;
  footer: ReactNode;
};

export function AuthShell({ children, title, description, footer }: AuthShellProps) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <MarketingAside />
      <main className="flex flex-col justify-center px-5 py-10 sm:px-8 lg:px-14 lg:py-12">
        <div className="mx-auto w-full max-w-88">
          <div className="mb-8 lg:hidden">
            <BrandMark />
          </div>
          <header className="mb-8 space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
          </header>
          {children}
          <footer className="mt-8 text-center text-sm text-muted-foreground">{footer}</footer>
        </div>
      </main>
    </div>
  );
}
