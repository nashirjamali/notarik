"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/components/dashboard/nav-items";
import { isNavActive, navHref } from "@/lib/dashboard-routes";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type NavRowProps = {
  item: NavItem;
  collapsed?: boolean;
  onNavigate?: () => void;
};

export function NavRow({ item, collapsed, onNavigate }: NavRowProps) {
  const pathname = usePathname();
  const Icon = item.icon;
  const href = navHref(item.id);
  const disabled = item.soon === true;
  const active = href ? isNavActive(pathname, href) : false;

  const className = cn(
    "flex w-full items-center rounded-2xl text-sm font-medium transition-colors",
    collapsed ? "justify-center px-2 py-3" : "gap-3 px-3 py-3 text-left min-h-11",
    disabled && "cursor-not-allowed text-muted-foreground/60",
    !disabled && !active && "text-muted-foreground hover:bg-muted hover:text-foreground",
    !disabled && active && "bg-primary/10 font-medium text-foreground",
  );

  const content = (
    <>
      <Icon size={18} stroke={1.6} aria-hidden className="shrink-0" />
      {!collapsed && (
        <>
          <span className="min-w-0 flex-1 truncate">{item.label}</span>
          {disabled && (
            <Badge variant="secondary" className="shrink-0 px-1.5 py-0 text-[10px] font-medium">
              Soon
            </Badge>
          )}
        </>
      )}
    </>
  );

  if (disabled || !href) {
    return (
      <button
        type="button"
        disabled={disabled}
        title={collapsed ? item.label : undefined}
        className={className}
      >
        {content}
      </button>
    );
  }

  return (
    <Link
      href={href}
      title={collapsed ? item.label : undefined}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
      className={className}
    >
      {content}
    </Link>
  );
}
