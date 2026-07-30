"use client";

import Link from "next/link";
import {
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarRightExpand,
  IconLogout,
} from "@tabler/icons-react";
import { formatIDR } from "@/lib/format";
import { DASHBOARD_ROUTES } from "@/lib/dashboard-routes";
import { NAV_SECTIONS } from "@/components/dashboard/nav-items";
import { NavRow } from "@/components/dashboard/NavRow";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const SIDEBAR_WIDTH_EXPANDED = "18rem";
export const SIDEBAR_WIDTH_COLLAPSED = "4.75rem";
export const SIDEBAR_INSET = "0.75rem";
export const SIDEBAR_FLOAT_INSET_Y = "1.25rem";
export const MOBILE_TOPBAR_HEIGHT = "3.5rem";
export const MOBILE_DRAWER_WIDTH = "min(18rem, calc(100vw - 2rem))";

type SidebarProps = {
  open?: boolean;
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  expenseCount?: number;
  total?: number;
  onClose?: () => void;
  onLogout: () => void;
};

function BrandMark({ collapsed }: { collapsed?: boolean }) {
  return (
    <Link
      href={DASHBOARD_ROUTES.dashboard}
      className={cn("flex min-w-0 items-center", collapsed ? "justify-center" : "gap-2.5")}
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-primary text-base font-semibold leading-none text-primary-foreground">
        N
      </span>
      {!collapsed && (
        <span className="truncate text-base font-semibold tracking-tight text-foreground">
          Notarik
        </span>
      )}
    </Link>
  );
}

function SidebarPanel({
  collapsed,
  onCollapsedChange,
  expenseCount = 0,
  total = 0,
  onClose,
  onLogout,
  className,
  collapsible = false,
  mode = "floating",
}: {
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  expenseCount?: number;
  total?: number;
  onClose?: () => void;
  onLogout: () => void;
  className?: string;
  collapsible?: boolean;
  mode?: "floating" | "drawer";
}) {
  const isDrawer = mode === "drawer";

  return (
    <aside
      className={cn(
        "flex h-full flex-col overflow-hidden bg-card",
        isDrawer ? "border-r border-border shadow-xl" : "rounded-3xl",
        className,
      )}
    >
      {!isDrawer && (
        <div
          className={cn(
            "sticky top-0 z-10 shrink-0 border-b border-border bg-card",
            collapsed ? "px-2 py-3" : "px-3 py-4",
          )}
        >
          <div
            className={cn(
              "flex items-center gap-2",
              collapsed ? "flex-col" : "justify-between px-2",
            )}
          >
            <BrandMark collapsed={collapsed} />
            {collapsible && onCollapsedChange && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="shrink-0 text-muted-foreground"
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                onClick={() => onCollapsedChange(!collapsed)}
              >
                {collapsed ? (
                  <IconLayoutSidebarRightExpand size={18} stroke={1.6} />
                ) : (
                  <IconLayoutSidebarLeftCollapse size={18} stroke={1.6} />
                )}
              </Button>
            )}
          </div>
        </div>
      )}

      <div
        className={cn(
          "flex-1 overflow-y-auto overscroll-contain",
          isDrawer ? "px-3 py-4" : collapsed ? "px-1.5 py-4 pb-2" : "px-3 py-4 pb-2",
        )}
      >
        <div className={cn("flex flex-col", collapsed && !isDrawer ? "gap-2" : "gap-5")}>
          {NAV_SECTIONS.map((section) => (
            <div key={section.id}>
              {section.label && (!collapsed || isDrawer) && (
                <p className="mb-1.5 px-3 text-xs font-medium text-muted-foreground">
                  {section.label}
                </p>
              )}
              <nav aria-label={section.label ?? "Dashboard"} className="flex flex-col gap-0.5">
                {section.items.map((item) => (
                  <NavRow
                    key={item.id}
                    item={item}
                    collapsed={collapsed && !isDrawer}
                    onNavigate={onClose}
                  />
                ))}
              </nav>
            </div>
          ))}
        </div>
      </div>

      <div
        className={cn(
          "shrink-0 border-t border-border",
          isDrawer
            ? "px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
            : collapsed
              ? "px-1.5 py-3"
              : "px-3 py-3",
        )}
      >
        {expenseCount > 0 && (!collapsed || isDrawer) && (
          <div className="mb-2 rounded-2xl bg-muted px-3 py-2.5">
            <p className="nums text-sm font-semibold text-foreground">{formatIDR(total)}</p>
            <p className="text-xs text-muted-foreground">
              {expenseCount} expense{expenseCount > 1 ? "s" : ""} logged
            </p>
          </div>
        )}

        <Button
          variant="ghost"
          title={collapsed && !isDrawer ? "Sign out" : undefined}
          className={cn(
            "text-muted-foreground",
            collapsed && !isDrawer ? "w-full justify-center px-2" : "w-full justify-start gap-3 px-3",
            isDrawer && "min-h-11",
          )}
          onClick={() => {
            onClose?.();
            onLogout();
          }}
        >
          <IconLogout size={18} stroke={1.6} aria-hidden />
          {(!collapsed || isDrawer) && "Sign out"}
        </Button>
      </div>
    </aside>
  );
}

export function Sidebar({
  open = false,
  collapsed = false,
  onCollapsedChange,
  expenseCount = 0,
  total = 0,
  onClose,
  onLogout,
}: SidebarProps) {
  const width = collapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH_EXPANDED;
  const slotWidth = `calc(${width} + ${SIDEBAR_INSET} * 2)`;

  return (
    <>
      <div className="hidden shrink-0 lg:block" style={{ width: slotWidth }}>
        <div
          className="fixed left-3 z-(--z-sticky) transition-[width] duration-200 ease-out"
          style={{
            width,
            top: SIDEBAR_FLOAT_INSET_Y,
            bottom: SIDEBAR_FLOAT_INSET_Y,
          }}
        >
          <SidebarPanel
            mode="floating"
            collapsed={collapsed}
            onCollapsedChange={onCollapsedChange}
            expenseCount={expenseCount}
            total={total}
            onLogout={onLogout}
            collapsible
          />
        </div>
      </div>

      <div className="lg:hidden" aria-hidden={!open}>
        {open && (
          <button
            type="button"
            aria-label="Close navigation"
            className="fixed inset-x-0 bottom-0 z-(--z-modal) bg-foreground/30 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200"
            style={{ top: MOBILE_TOPBAR_HEIGHT }}
            onClick={onClose}
          />
        )}

        <div
          className={cn(
            "fixed bottom-0 left-0 z-(--z-modal) transition-transform duration-200 ease-out motion-reduce:transition-none",
            open ? "translate-x-0" : "pointer-events-none -translate-x-full",
          )}
          style={{ width: MOBILE_DRAWER_WIDTH, top: MOBILE_TOPBAR_HEIGHT }}
          role="dialog"
          aria-modal={open}
          aria-label="Navigation"
        >
          <SidebarPanel
            mode="drawer"
            expenseCount={expenseCount}
            total={total}
            onClose={onClose}
            onLogout={onLogout}
          />
        </div>
      </div>
    </>
  );
}
