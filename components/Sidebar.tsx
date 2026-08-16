"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Toggle } from "@/components/Toggle";
import {
  CalendarIcon,
  HomeIcon,
  MoonIcon,
  PieChartIcon,
  ReceiptIcon,
  SettingsIcon,
  WalletIcon,
} from "@/components/icons";
import { formatAmount } from "@/lib/format";

export type SidebarId = "dashboard" | "month" | "receipts" | "recap" | "settings";

type Props = {
  dark?: boolean;
  onDarkChange?: (dark: boolean) => void;
  active?: SidebarId;
  onNavigate?: (id: SidebarId) => void;
  spent?: number;
  limit?: number | null;
  className?: string;
};

const HREF: Record<SidebarId, string> = {
  dashboard: "/",
  month: "/month",
  receipts: "/receipts",
  recap: "/recap",
  settings: "/settings",
};

const MAIN: { id: SidebarId; label: string; icon: ReactNode }[] = [
  { id: "dashboard", label: "Dashboard", icon: <HomeIcon size={20} /> },
  { id: "month", label: "This month", icon: <CalendarIcon size={20} /> },
  { id: "receipts", label: "Receipts", icon: <ReceiptIcon size={20} /> },
  { id: "recap", label: "Recap", icon: <PieChartIcon size={20} /> },
];

const FOOT: { id: SidebarId; label: string; icon: ReactNode }[] = [
  { id: "settings", label: "Settings", icon: <SettingsIcon size={20} /> },
];

function navClass(active: boolean, dark: boolean) {
  return `flex w-full cursor-pointer items-center gap-3 rounded-[8px] px-3 py-2 text-left text-base tracking-[0.32px] transition-colors duration-150 ${
    active
      ? dark
        ? "border border-solid border-grey-700 bg-ink font-semibold text-grey-25"
        : "bg-bg font-semibold text-ink shadow-[0_4px_8px_-5px_rgba(0,0,0,0.15)] ring-1 ring-border"
      : dark
        ? "font-medium text-grey-400 hover:bg-grey-700 hover:text-grey-25"
        : "font-medium text-grey-400 hover:bg-grey-50 hover:text-ink"
  }`;
}

function NavItem({
  icon,
  label,
  active,
  dark,
  href,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  active?: boolean;
  dark?: boolean;
  href: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      onClick={onClick}
      className={navClass(!!active, !!dark)}
    >
      <span aria-hidden className="inline-flex size-5 shrink-0 overflow-clip">
        {icon}
      </span>
      <span className="min-w-0 flex-1">{label}</span>
    </Link>
  );
}

export function Sidebar({
  dark = false,
  onDarkChange,
  active = "dashboard",
  onNavigate,
  spent = 0,
  limit = null,
  className,
}: Props) {
  const hasLimit = typeof limit === "number" && limit > 0;
  const percent = hasLimit ? Math.min(Math.round((spent / limit) * 100), 100) : 0;

  return (
    <aside
      className={`flex h-dvh w-[270px] shrink-0 flex-col border-r border-solid ${
        dark ? "border-grey-700 bg-grey-800" : "border-border bg-grey-25"
      }${className ? ` ${className}` : ""}`}
    >
      <div className="flex h-[72px] w-full shrink-0 items-center px-6 py-5">
        <Link href="/" className="flex items-center gap-3">
          <span className="relative size-8 shrink-0 overflow-clip">
            <img alt="" src="/brand/mark.svg" width={32} height={32} className="size-full" />
          </span>
          <p
            className={`text-2xl font-semibold leading-[1.3] tracking-[-0.48px] ${
              dark ? "text-grey-0" : "text-ink"
            }`}
          >
            Notarik
          </p>
        </Link>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-6 px-4 py-5">
        <nav aria-label="Main" className="flex w-full flex-col gap-1">
          {MAIN.map((item) => (
            <NavItem
              key={item.id}
              icon={item.icon}
              label={item.label}
              active={active === item.id}
              dark={dark}
              href={HREF[item.id]}
              onClick={() => onNavigate?.(item.id)}
            />
          ))}
        </nav>

        <div className="min-h-0 flex-1" />

        <section
          aria-labelledby="sidebar-budget-label"
          className={`flex w-full shrink-0 flex-col gap-4 overflow-clip rounded-md border border-solid pb-2 shadow-[0_1px_2px_0_rgba(10,13,20,0.03)] ${
            dark ? "border-grey-600 bg-grey-700" : "border-border bg-grey-50"
          }`}
        >
          <div
            className={`flex w-full items-center gap-2 py-1.5 pr-1.5 pl-2.5 ${
              dark ? "bg-grey-600" : "bg-bg"
            }`}
          >
            <span
              aria-hidden
              className={`inline-flex size-4 shrink-0 overflow-clip ${dark ? "text-grey-0" : "text-ink"}`}
            >
              <WalletIcon size={16} />
            </span>
            <p
              id="sidebar-budget-label"
              className={`text-xs leading-4 font-medium ${dark ? "text-grey-0" : "text-ink"}`}
            >
              Budget Usage
            </p>
          </div>
          <div className="flex w-full flex-col gap-1.5 px-2">
            <p
              className={`nums text-base font-medium tracking-[0.32px] ${
                dark ? "text-grey-0" : "text-ink"
              }`}
            >
              {hasLimit ? `${percent}%` : "—"}
            </p>
            <div
              className={`h-1.5 w-full overflow-clip rounded-full ${
                dark ? "bg-grey-600" : "bg-grey-100"
              }`}
              role="progressbar"
              aria-valuenow={hasLimit ? percent : 0}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Budget used"
            >
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${hasLimit ? percent : 0}%` }}
              />
            </div>
            <p className="nums text-xs tracking-[0.24px] text-grey-400">
              {hasLimit ? (
                <>
                  {formatAmount(spent)} of{" "}
                  <span className="font-semibold">{formatAmount(limit)}</span> IDR spent
                </>
              ) : (
                "No monthly limit set"
              )}
            </p>
          </div>
        </section>

        <nav aria-label="Utility" className="flex w-full shrink-0 flex-col gap-1">
          {FOOT.map((item) => (
            <NavItem
              key={item.id}
              icon={item.icon}
              label={item.label}
              active={active === item.id}
              dark={dark}
              href={HREF[item.id]}
              onClick={() => onNavigate?.(item.id)}
            />
          ))}
          <div className="flex w-full items-center gap-3 rounded-[8px] px-3 py-2 text-base font-medium tracking-[0.32px] text-grey-400">
            <span aria-hidden className="inline-flex size-5 shrink-0 overflow-clip">
              <MoonIcon size={20} />
            </span>
            <span className="min-w-0 flex-1">Dark Mode</span>
            <Toggle
              checked={dark}
              onCheckedChange={onDarkChange}
              aria-label="Dark mode"
            />
          </div>
        </nav>
      </div>
    </aside>
  );
}
