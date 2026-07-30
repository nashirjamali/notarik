export const DASHBOARD_ROUTES = {
  dashboard: "/dashboard",
  "add-receipt": "/add-receipt",
  transactions: "/transactions",
  recap: "/recap",
  budget: "/budget",
  projection: "/projection",
  backup: "/data",
} as const;

export type DashboardRouteId = keyof typeof DASHBOARD_ROUTES;

export function navHref(id: string): string | undefined {
  if (id in DASHBOARD_ROUTES) {
    return DASHBOARD_ROUTES[id as DashboardRouteId];
  }
  return undefined;
}

export function isNavActive(pathname: string, href: string): boolean {
  return pathname === href;
}
