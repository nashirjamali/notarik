"use client";

import Link from "next/link";
import { IconCamera, IconChartPie, IconDatabase } from "@tabler/icons-react";
import { DASHBOARD_ROUTES } from "@/lib/dashboard-routes";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    title: "Photograph a receipt",
    body: "Upload or snap a photo — groceries, dining, anything on paper.",
  },
  {
    title: "Review the entry",
    body: "We read merchant, total, and category. Fix anything before saving.",
  },
  {
    title: "See your recap",
    body: "Spending rolls up by category so you know where it went.",
  },
] as const;

export function DashboardEmptyState() {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-balance">Dashboard</h1>
        <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Your spending recap lives here once receipts are logged. No spreadsheet required.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start lg:gap-10">
        <div className="rounded-3xl bg-card px-6 py-8">
          <span className="grid size-12 place-items-center rounded-2xl bg-primary/15 text-primary">
            <IconCamera size={24} stroke={1.6} />
          </span>
          <h2 className="mt-5 text-xl font-semibold tracking-tight text-balance">
            Start with one receipt
          </h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            Notarik turns a receipt photo into a categorized expense entry. The whole flow
            takes under a minute.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href={DASHBOARD_ROUTES["add-receipt"]} className={cn(buttonVariants())}>
              <IconCamera size={18} stroke={1.6} />
              Add your first receipt
            </Link>
            <Link
              href={DASHBOARD_ROUTES.backup}
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              <IconDatabase size={18} stroke={1.6} />
              Import from Excel
            </Link>
          </div>
        </div>

        <div className="space-y-4">
          {STEPS.map((step) => (
            <div key={step.title} className="rounded-3xl bg-card px-5 py-4">
              <p className="text-sm font-medium text-foreground">{step.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
            </div>
          ))}
          <p className="flex items-center gap-2 px-1 text-xs text-muted-foreground">
            <IconChartPie size={14} stroke={1.6} />
            Receipts are processed on the server and saved to your account.
          </p>
        </div>
      </div>
    </div>
  );
}
