"use client";

import { useEffect, useMemo, useState } from "react";
import { CATEGORY_META } from "@/lib/categories";
import { CATEGORIES, type Category, type Transaction } from "@/lib/types";
import { formatDate, formatIDR } from "@/lib/format";
import { Checkbox } from "@/components/Checkbox";
import { Button } from "@/components/Button";
import { CHIP, IconChip } from "@/components/dashboard/DashboardLayout";
import {
  ChevronSelectorVerticalIcon,
  DotsVerticalIcon,
  FilterIcon,
  SearchIcon,
  TrashIcon,
  XIcon,
} from "@/components/icons";

type SortKey = "merchant" | "date" | "category" | "total";

type Props = {
  txs: Transaction[];
  query: string;
  onQueryChange: (q: string) => void;
  category: Category | "all";
  onCategoryChange: (c: Category | "all") => void;
  title?: string;
  compact?: boolean;
  fill?: boolean;
  onOpen: (tx: Transaction) => void;
  onDelete: (id: string) => void;
};

function matches(tx: Transaction, q: string): boolean {
  if (!q) return true;
  const hay = `${tx.merchant} ${tx.category} ${tx.items.map((i) => i.name).join(" ")}`.toLowerCase();
  return hay.includes(q);
}

export function TransactionTable({
  txs,
  query,
  onQueryChange,
  category,
  onCategoryChange,
  title,
  compact = false,
  fill = false,
  onOpen,
  onDelete,
}: Props) {
  const [filterOpen, setFilterOpen] = useState(false);
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({
    key: "date",
    dir: "desc",
  });
  const [menuId, setMenuId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return txs
      .filter((t) => (category === "all" ? true : t.category === category) && matches(t, q))
      .sort((a, b) => {
        const dir = sort.dir === "asc" ? 1 : -1;
        if (sort.key === "total") return (a.total - b.total) * dir;
        if (sort.key === "date") {
          return (a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt)) * dir;
        }
        if (sort.key === "category") return a.category.localeCompare(b.category) * dir;
        return a.merchant.localeCompare(b.merchant) * dir;
      });
  }, [txs, query, category, sort]);

  const shown = compact ? filtered.slice(0, 8) : filtered;
  const allShownSelected = shown.length > 0 && shown.every((t) => selected.has(t.id));

  function toggleSort(key: SortKey) {
    setSort((prev) =>
      prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" },
    );
  }

  function toggleAll() {
    if (allShownSelected) {
      setSelected(new Set());
      return;
    }
    setSelected(new Set(shown.map((t) => t.id)));
  }

  return (
    <section
      className={`flex flex-col overflow-clip rounded-[12px] border border-solid border-border bg-bg pb-2 ${
        fill ? "min-h-0 flex-1" : ""
      }`}
    >
      <div className="flex h-16 items-center justify-between border-b border-solid border-border p-4 lg:h-auto lg:p-5">
        <p className="text-sm font-semibold tracking-[0.28px] text-ink lg:text-base">
          {title ?? (compact ? "Recent receipts" : "Receipts")}
        </p>
        <div className="flex items-center gap-2">
          <label className={`hidden h-8 w-[265px] items-center gap-1.5 overflow-clip rounded-[8px] pr-2 pl-1.5 lg:flex ${CHIP}`}>
            <span className="inline-flex size-4 shrink-0 overflow-clip text-grey-400">
              <SearchIcon size={16} />
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search receipts..."
              className="min-w-0 flex-1 bg-transparent text-xs font-medium tracking-[0.24px] text-ink outline-none placeholder:text-grey-400"
            />
          </label>
          <IconChip label="Search transactions" size={32} className="rounded-[8px] lg:hidden">
            <SearchIcon size={16} />
          </IconChip>
          <div className="relative">
            <button
              type="button"
              aria-label="Filter transactions"
              onClick={() => setFilterOpen((o) => !o)}
              className={`inline-flex size-8 items-center justify-center overflow-clip rounded-[8px] ${CHIP}`}
            >
              <FilterIcon size={16} />
            </button>
            {filterOpen && (
              <div className="absolute right-0 z-[var(--z-sticky)] mt-2 w-56 overflow-clip rounded-[12px] border border-border bg-bg p-3 shadow-[0_12px_24px_-12px_rgba(10,13,20,0.2)]">
                <p className="mb-2 text-xs font-semibold tracking-[0.24px] text-ink">Category</p>
                <div className="flex flex-col gap-1">
                  <FilterOption
                    label="All"
                    active={category === "all"}
                    onClick={() => {
                      onCategoryChange("all");
                      setFilterOpen(false);
                    }}
                  />
                  {CATEGORIES.map((c) => (
                    <FilterOption
                      key={c}
                      label={c}
                      active={category === c}
                      onClick={() => {
                        onCategoryChange(c);
                        setFilterOpen(false);
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {shown.length === 0 ? (
        <p className={`px-5 py-12 text-center text-sm text-muted ${fill ? "flex min-h-0 flex-1 items-center justify-center" : ""}`}>
          {query.trim() || category !== "all"
            ? "No expenses match those filters."
            : "No expenses yet. Add a receipt to get started."}
        </p>
      ) : (
        <div className={`overflow-x-auto ${fill ? "min-h-0 flex-1 overflow-auto" : ""}`}>
          <table className="w-full min-w-[656px] border-collapse lg:min-w-0">
            <thead>
              <tr className="h-10 bg-grey-25 text-left text-xs font-semibold tracking-[0.24px] text-grey-400">
                <th className="border-b border-border px-4">
                  <div className="flex items-center gap-3">
                    <Checkbox
                      aria-label="Select all transactions"
                      checked={allShownSelected}
                      onChange={toggleAll}
                    />
                    <SortHead label="Merchant" onClick={() => toggleSort("merchant")} />
                  </div>
                </th>
                <th className="border-b border-border px-4">
                  <SortHead label="Date" onClick={() => toggleSort("date")} />
                </th>
                <th className="border-b border-border px-4">
                  <SortHead label="Category" onClick={() => toggleSort("category")} />
                </th>
                <th className="border-b border-border px-4">
                  <SortHead label="Amount" onClick={() => toggleSort("total")} />
                </th>
                <th className="w-12 border-b border-border" />
              </tr>
            </thead>
            <tbody>
              {shown.map((tx) => (
                <tr key={tx.id} className="h-14 border-b border-border last:border-b-0">
                  <td className="px-4">
                    <div className="flex items-center gap-3">
                      <Checkbox
                        aria-label={`Select ${tx.merchant}`}
                        checked={selected.has(tx.id)}
                        onChange={() => {
                          setSelected((prev) => {
                            const next = new Set(prev);
                            if (next.has(tx.id)) next.delete(tx.id);
                            else next.add(tx.id);
                            return next;
                          });
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => onOpen(tx)}
                        className="flex min-w-0 items-center gap-3 text-left"
                      >
                        <span
                          className="size-6 shrink-0 rounded-full"
                          style={{ backgroundColor: CATEGORY_META[tx.category].color }}
                          aria-hidden
                        />
                        <span className="truncate text-sm font-medium tracking-[0.28px] text-ink">
                          {tx.merchant}
                        </span>
                      </button>
                    </div>
                  </td>
                  <td className="nums px-4 text-sm text-ink">{formatDate(tx.date)}</td>
                  <td className="px-4">
                    <span className="inline-flex rounded-[6px] bg-grey-25 px-2 py-1 text-xs font-semibold tracking-[0.24px] text-ink">
                      {tx.category}
                    </span>
                  </td>
                  <td className="nums px-4 text-sm font-semibold text-ink">{formatIDR(tx.total)}</td>
                  <td className="relative px-2">
                    <button
                      type="button"
                      aria-label="Row actions"
                      onClick={() => setMenuId(menuId === tx.id ? null : tx.id)}
                      className="inline-flex size-7 items-center justify-center rounded-[6px] text-grey-400 transition-colors duration-150 hover:bg-grey-25 hover:text-ink"
                    >
                      <DotsVerticalIcon size={16} />
                    </button>
                    {menuId === tx.id && (
                      <RowMenu
                        onOpen={() => {
                          setMenuId(null);
                          onOpen(tx);
                        }}
                        onDelete={() => {
                          setMenuId(null);
                          onDelete(tx.id);
                        }}
                        onClose={() => setMenuId(null)}
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function SortHead({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 text-xs font-semibold tracking-[0.24px] text-grey-400"
    >
      {label}
      <ChevronSelectorVerticalIcon size={16} />
    </button>
  );
}

function FilterOption({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-[8px] px-2 py-1.5 text-left text-sm ${
        active ? "bg-primary-soft font-semibold text-ink" : "text-muted hover:bg-grey-25 hover:text-ink"
      }`}
    >
      {label}
    </button>
  );
}

function RowMenu({
  onOpen,
  onDelete,
  onClose,
}: {
  onOpen: () => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="absolute right-2 z-[var(--z-sticky)] mt-1 w-36 overflow-clip rounded-[10px] border border-border bg-bg py-1 shadow-[0_12px_24px_-12px_rgba(10,13,20,0.2)]">
      <button
        type="button"
        onClick={onOpen}
        className="block w-full px-3 py-2 text-left text-sm text-ink hover:bg-grey-25"
      >
        View details
      </button>
      <button
        type="button"
        onClick={onDelete}
        className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-danger hover:bg-error-0"
      >
        <TrashIcon size={14} />
        Delete
      </button>
    </div>
  );
}

export function TransactionDetailDrawer({
  tx,
  onClose,
  onDelete,
  onDeleteItem,
}: {
  tx: Transaction | null;
  onClose: () => void;
  onDelete: (id: string) => void;
  onDeleteItem?: (txId: string, itemIndex: number) => void;
}) {
  if (!tx) return null;

  return (
    <div className="fixed inset-0 z-[var(--z-modal)] flex justify-end">
      <button type="button" aria-label="Close details" className="absolute inset-0 bg-ink/30" onClick={onClose} />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="tx-detail-title"
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-border bg-bg shadow-[-16px_0_40px_-24px_rgba(10,13,20,0.25)]"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 id="tx-detail-title" className="text-lg font-semibold tracking-[-0.32px] text-ink">
            Receipt
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="inline-flex size-8 items-center justify-center rounded-[8px] text-grey-400 hover:bg-grey-25 hover:text-ink"
          >
            <XIcon size={18} />
          </button>
        </div>
        <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-5">
          <div>
            <p className="text-xs tracking-[0.24px] text-grey-400">Merchant</p>
            <p className="mt-1 text-base font-semibold text-ink">{tx.merchant}</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs tracking-[0.24px] text-grey-400">Date</p>
              <p className="nums mt-1 text-sm text-ink">{formatDate(tx.date)}</p>
            </div>
            <div>
              <p className="text-xs tracking-[0.24px] text-grey-400">Category</p>
              <p className="mt-1 text-sm text-ink">{tx.category}</p>
            </div>
          </div>
          <div>
            <p className="text-xs tracking-[0.24px] text-grey-400">Amount</p>
            <p className="nums mt-1 text-2xl font-semibold tracking-[-0.48px] text-ink">
              {formatIDR(tx.total)}
            </p>
          </div>
          {tx.items.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold tracking-[0.24px] text-ink">Line items</p>
              <ul className="divide-y divide-border rounded-[12px] border border-border">
                {tx.items.map((item, idx) => (
                  <li key={`${item.name}-${idx}`} className="flex items-center justify-between gap-3 px-3 py-2.5">
                    <span className="min-w-0 truncate text-sm text-ink">
                      {item.qty && item.qty > 1 ? `${item.qty}× ` : ""}
                      {item.name}
                    </span>
                    <span className="flex items-center gap-2">
                      {item.price != null && (
                        <span className="nums text-sm text-muted">{formatIDR(item.price)}</span>
                      )}
                      {onDeleteItem && (
                        <button
                          type="button"
                          aria-label={`Delete ${item.name}`}
                          onClick={() => onDeleteItem(tx.id, idx)}
                          className="rounded-[6px] p-1 text-grey-400 hover:bg-error-0 hover:text-danger"
                        >
                          <TrashIcon size={14} />
                        </button>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="border-t border-border p-5">
          <Button
            variant="secondary"
            size="md"
            className="w-full text-danger"
            onClick={() => onDelete(tx.id)}
            leftIcon={<TrashIcon size={16} />}
          >
            Delete expense
          </Button>
        </div>
      </aside>
    </div>
  );
}
