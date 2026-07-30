import {
  IconAdjustments,
  IconArrowsLeftRight,
  IconBell,
  IconBookmark,
  IconBuildingBank,
  IconBuildingStore,
  IconCalendar,
  IconCamera,
  IconCash,
  IconChartBar,
  IconChartPie,
  IconCreditCard,
  IconCurrencyDollar,
  IconDatabase,
  IconHelp,
  IconHome,
  IconLayoutDashboard,
  IconList,
  IconPhoto,
  IconPlug,
  IconReceiptTax,
  IconRepeat,
  IconReportAnalytics,
  IconSearch,
  IconSettings,
  IconTags,
  IconTarget,
  IconTrendingUp,
  IconUser,
  IconUsers,
  IconWallet,
} from "@tabler/icons-react";
import type { TablerIcon } from "@tabler/icons-react";

export type NavItem = {
  id: string;
  label: string;
  icon: TablerIcon;
  soon?: boolean;
};

export type NavSection = {
  id: string;
  label?: string;
  items: NavItem[];
};

export const NAV_SECTIONS: NavSection[] = [
  {
    id: "track",
    label: "Track",
    items: [
      { id: "dashboard", label: "Dashboard", icon: IconLayoutDashboard },
      { id: "add-receipt", label: "Add receipt", icon: IconCamera },
      { id: "transactions", label: "Transactions", icon: IconList },
      { id: "recap", label: "Recap", icon: IconChartPie },
      { id: "calendar", label: "Calendar", icon: IconCalendar, soon: true },
    ],
  },
  {
    id: "plan",
    label: "Plan",
    items: [
      { id: "budget", label: "Budget", icon: IconWallet },
      { id: "projection", label: "Projection", icon: IconTrendingUp },
      { id: "income", label: "Income", icon: IconCash, soon: true },
      { id: "goals", label: "Savings goals", icon: IconTarget, soon: true },
      { id: "subscriptions", label: "Subscriptions", icon: IconCreditCard, soon: true },
      { id: "compare", label: "Compare months", icon: IconArrowsLeftRight, soon: true },
      { id: "reports", label: "Reports", icon: IconReportAnalytics, soon: true },
      { id: "analytics", label: "Analytics", icon: IconChartBar, soon: true },
      { id: "tax", label: "Tax & deductions", icon: IconReceiptTax, soon: true },
    ],
  },
  {
    id: "organize",
    label: "Organize",
    items: [
      { id: "search", label: "Search", icon: IconSearch, soon: true },
      { id: "categories", label: "Categories", icon: IconTags, soon: true },
      { id: "tags", label: "Tags", icon: IconBookmark, soon: true },
      { id: "merchants", label: "Merchants", icon: IconBuildingStore, soon: true },
      { id: "rules", label: "Auto rules", icon: IconAdjustments, soon: true },
      { id: "receipts", label: "Receipt archive", icon: IconPhoto, soon: true },
      { id: "currency", label: "Multi-currency", icon: IconCurrencyDollar, soon: true },
      { id: "backup", label: "Import & export", icon: IconDatabase },
    ],
  },
  {
    id: "share",
    label: "Share",
    items: [
      { id: "split-bill", label: "Split bill", icon: IconUsers, soon: true },
      { id: "household", label: "Household", icon: IconHome, soon: true },
      { id: "recurring", label: "Recurring", icon: IconRepeat, soon: true },
    ],
  },
  {
    id: "account",
    label: "Account",
    items: [
      { id: "accounts", label: "Bank sync", icon: IconBuildingBank, soon: true },
      { id: "integrations", label: "Integrations", icon: IconPlug, soon: true },
      { id: "notifications", label: "Notifications", icon: IconBell, soon: true },
      { id: "profile", label: "Profile", icon: IconUser, soon: true },
      { id: "settings", label: "Settings", icon: IconSettings, soon: true },
      { id: "help", label: "Help", icon: IconHelp, soon: true },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_SECTIONS.flatMap((section) => section.items);
