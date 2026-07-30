"use client";

import { useRouter } from "next/navigation";
import { IconLoader2 } from "@tabler/icons-react";
import { useEffect, useState, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import { useExpenses } from "@/components/dashboard/ExpensesProvider";
import {
  Sidebar,
  SIDEBAR_WIDTH_COLLAPSED,
  SIDEBAR_WIDTH_EXPANDED,
} from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import { Skeleton } from "@/components/ui/skeleton";

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { transactions, total, loading } = useExpenses();
  const [navOpen, setNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const sidebarWidth = sidebarCollapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH_EXPANDED;

  useEffect(() => {
    if (!navOpen) return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setNavOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.documentElement.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [navOpen]);

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <div
      className="min-h-dvh bg-canvas lg:pl-[calc(var(--sidebar-slot)+1.5rem)]"
      style={{ "--sidebar-slot": sidebarWidth } as React.CSSProperties}
    >
      <Sidebar
        open={navOpen}
        collapsed={sidebarCollapsed}
        onCollapsedChange={setSidebarCollapsed}
        expenseCount={transactions.length}
        total={total}
        onClose={() => setNavOpen(false)}
        onLogout={handleLogout}
      />
      <div className="flex min-h-dvh flex-col">
        <Topbar
          expenseCount={transactions.length}
          total={total}
          navOpen={navOpen}
          onToggleNav={() => setNavOpen((open) => !open)}
        />
        <main className="w-full flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
          {loading ? (
            <div className="flex flex-col gap-4">
              <Skeleton className="h-8 w-32" />
              <Skeleton className="h-64 w-full rounded-4xl" />
              <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <IconLoader2 size={16} className="animate-spin" />
                Loading your expenses…
              </p>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
