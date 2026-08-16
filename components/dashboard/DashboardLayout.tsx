"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Sidebar, type SidebarId } from "@/components/Sidebar";
import {
  AlignJustifyIcon,
  CameraIcon,
  ChevronDownIcon,
  SearchIcon,
} from "@/components/icons";

export const CHIP =
  "cursor-pointer bg-bg shadow-[0_4px_8px_-5px_rgba(0,0,0,0.15)] ring-1 ring-border transition-colors duration-150 hover:bg-grey-25";

export function IconChip({
  children,
  className,
  label,
  size = 40,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  label: string;
  size?: number;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`inline-flex shrink-0 items-center justify-center overflow-clip ${CHIP} ${className ?? ""}`}
      style={{ width: size, height: size }}
    >
      <span className="inline-flex size-5 items-center justify-center overflow-clip">{children}</span>
    </button>
  );
}

function activeFromPath(pathname: string): SidebarId {
  if (pathname.startsWith("/month")) return "month";
  if (pathname.startsWith("/receipts")) return "receipts";
  if (pathname.startsWith("/recap")) return "recap";
  if (pathname.startsWith("/settings")) return "settings";
  return "dashboard";
}

type Props = {
  children: ReactNode;
  title?: string;
  active?: SidebarId;
  onNavigate?: (id: SidebarId) => void;
  dark?: boolean;
  onDarkChange?: (dark: boolean) => void;
  spent?: number;
  limit?: number | null;
};

export function DashboardLayout({
  children,
  title,
  active,
  onNavigate,
  dark,
  onDarkChange,
  spent,
  limit,
}: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [navOpen, setNavOpen] = useState(false);
  const resolvedActive = active ?? activeFromPath(pathname);
  const resolvedTitle =
    title ??
    (
      {
        dashboard: "Dashboard",
        month: "This month",
        receipts: "Receipts",
        recap: "Recap",
        settings: "Settings",
      } satisfies Record<SidebarId, string>
    )[resolvedActive];

  function handleNavigate(id: SidebarId) {
    setNavOpen(false);
    onNavigate?.(id);
  }

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get("q");
    const value = typeof q === "string" ? q.trim() : "";
    router.push(value ? `/receipts?q=${encodeURIComponent(value)}` : "/receipts");
    setNavOpen(false);
  }

  return (
    <div className="relative flex min-h-dvh overflow-x-clip bg-bg lg:bg-grey-25">
      {navOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setNavOpen(false)}
          className="fixed inset-0 z-40 bg-ink/20 lg:hidden"
        />
      )}
      <div
        className={`shrink-0 max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-50 max-lg:transition-transform max-lg:duration-200 ${
          navOpen ? "max-lg:translate-x-0" : "max-lg:-translate-x-full"
        }`}
      >
        <Sidebar
          active={resolvedActive}
          onNavigate={handleNavigate}
          dark={dark}
          onDarkChange={onDarkChange}
          spent={spent}
          limit={limit}
        />
      </div>
      <div className="relative z-0 flex min-h-0 min-w-0 flex-1 flex-col overflow-x-clip bg-bg">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-solid border-border px-6 py-4 lg:h-[72px] lg:py-0">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <IconChip
              label="Open menu"
              size={32}
              className="rounded-[8px] lg:hidden"
              onClick={() => setNavOpen(true)}
            >
              <AlignJustifyIcon size={20} />
            </IconChip>
            <h1 className="hidden min-w-0 flex-1 text-2xl font-semibold leading-[1.3] tracking-[-0.48px] text-ink lg:block">
              {resolvedTitle}
            </h1>
          </div>
          <div className="flex items-center gap-3 lg:gap-4">
            <Link href="/receipts" aria-label="Search receipts" className={`inline-flex size-8 items-center justify-center overflow-clip rounded-[8px] p-1.5 lg:hidden ${CHIP}`}>
              <SearchIcon size={20} />
            </Link>
            <form
              onSubmit={handleSearch}
              className={`hidden h-10 w-[238px] items-center gap-2 overflow-clip rounded-[12px] px-3 lg:flex ${CHIP}`}
            >
              <span className="inline-flex size-4 shrink-0 overflow-clip text-grey-400">
                <SearchIcon size={16} />
              </span>
              <input
                type="search"
                name="q"
                placeholder="Search"
                className="min-w-0 flex-1 bg-transparent text-sm font-medium tracking-[0.28px] text-ink outline-none placeholder:text-grey-400"
              />
            </form>
            <Link
              href="/settings"
              className="hidden h-10 items-center gap-2 overflow-clip rounded-[8px] transition-colors duration-150 hover:bg-grey-25 lg:flex"
            >
              <span className="relative size-8 shrink-0 overflow-clip rounded-full">
                <img
                  alt=""
                  src="/ui/avatar.jpg"
                  width={32}
                  height={32}
                  className="size-full object-cover"
                />
              </span>
              <span className="flex flex-col items-start">
                <span className="text-sm font-medium tracking-[0.28px] text-ink">Notarik</span>
                <span className="text-xs tracking-[0.24px] text-grey-400">Personal Account</span>
              </span>
              <ChevronDownIcon size={16} className="text-ink" />
            </Link>
          </div>
        </header>
        <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-auto px-6 py-4 lg:overflow-hidden lg:p-6">
          {children}
        </main>
      </div>
      {resolvedActive !== "dashboard" && (
        <Link
          href="/"
          aria-label="Snap a receipt"
          className="fixed right-5 bottom-5 z-[var(--z-sticky)] inline-flex size-14 items-center justify-center overflow-clip rounded-[12px] bg-primary text-primary-ink shadow-[0_8px_24px_-8px_rgba(111,69,229,0.55)] lg:right-8 lg:bottom-8"
        >
          <CameraIcon size={24} />
        </Link>
      )}
    </div>
  );
}
