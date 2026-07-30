"use client";

import { Fragment, useMemo, useState } from "react";
import {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconSearch,
  IconTrash,
} from "@tabler/icons-react";
import { categoryMeta } from "@/lib/categories";
import { formatDate, formatIDR } from "@/lib/format";
import { monthKeyOf, monthLabel } from "@/lib/recap";
import type { Transaction } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

const PAGE_SIZE = 25;

type Props = {
  txs: Transaction[];
  onDelete: (id: string) => void;
  onDeleteItem?: (txId: string, itemIndex: number) => void;
  grouped: boolean;
};

function matches(tx: Transaction, q: string): boolean {
  if (!q) return true;
  const hay = `${tx.merchant} ${tx.category} ${tx.items
    .map((i) => i.name)
    .join(" ")}`.toLowerCase();
  return hay.includes(q);
}

export function TransactionList({ txs, onDelete, onDeleteItem, grouped }: Props) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const q = query.trim().toLowerCase();

  const sorted = useMemo(
    () =>
      [...txs].sort(
        (a, b) =>
          b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
      ),
    [txs],
  );

  const filtered = useMemo(() => sorted.filter((t) => matches(t, q)), [sorted, q]);

  const monthTotals = useMemo(() => {
    const m = new Map<string | null, number>();
    for (const tx of filtered) {
      const k = monthKeyOf(tx.date);
      m.set(k, (m.get(k) ?? 0) + tx.total);
    }
    return m;
  }, [filtered]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(start, start + PAGE_SIZE);

  const rows = pageItems.map((tx, i) => {
    const mk = monthKeyOf(tx.date);
    const prevMk = i > 0 ? monthKeyOf(pageItems[i - 1].date) : undefined;
    return { tx, mk, showHeader: grouped && mk !== prevMk };
  });

  function onSearch(value: string) {
    setQuery(value);
    setPage(1);
  }

  return (
    <section aria-labelledby="tx-heading">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 px-1">
        <h2 id="tx-heading" className="font-heading text-xl tracking-tight">
          Transactions
        </h2>
        <span className="nums text-xs text-muted-foreground">
          {filtered.length}
          {q ? ` of ${txs.length}` : ""} total
        </span>
      </div>

      <div className="relative mb-3">
        <IconSearch
          size={17}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          value={query}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search merchant, category, or item"
          aria-label="Search transactions"
          className="pl-10"
        />
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-sm text-muted-foreground">
              No expenses match{" "}
              <span className="font-medium text-foreground">"{query.trim()}"</span>.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="gap-0 py-0">
          <ul>
            {rows.map(({ tx, mk, showHeader }) => (
              <Fragment key={tx.id}>
                {showHeader && (
                  <li className="flex items-baseline justify-between gap-3 bg-muted/50 px-4 py-2 sm:px-5">
                    <span className="text-xs font-medium">
                      {mk ? monthLabel(mk) : "No date"}
                    </span>
                    <span className="nums text-xs text-muted-foreground">
                      {formatIDR(monthTotals.get(mk) ?? 0)}
                    </span>
                  </li>
                )}
                <Row
                  tx={tx}
                  onDelete={onDelete}
                  onDeleteItem={onDeleteItem}
                  withHeader={showHeader}
                />
              </Fragment>
            ))}
          </ul>
        </Card>
      )}

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between gap-4">
          <p className="nums text-xs text-muted-foreground">
            {start + 1}–{Math.min(start + PAGE_SIZE, filtered.length)} of{" "}
            {filtered.length}
          </p>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              aria-label="Previous page"
            >
              <IconChevronLeft size={18} />
            </Button>
            <span className="nums px-1 text-xs text-muted-foreground">
              {safePage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="icon-sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage >= totalPages}
              aria-label="Next page"
            >
              <IconChevronRight size={18} />
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}

function Row({
  tx,
  onDelete,
  onDeleteItem,
  withHeader,
}: {
  tx: Transaction;
  onDelete: (id: string) => void;
  onDeleteItem?: (txId: string, itemIndex: number) => void;
  withHeader: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const hasItems = tx.items.length > 0;

  return (
    <li className={withHeader ? "" : "border-t"}>
      <div className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50 sm:px-5">
        <span
          className="size-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: categoryMeta(tx.category).color }}
          aria-hidden
        />

        {hasItems ? (
          <Collapsible open={open} onOpenChange={setOpen} className="min-w-0 flex-1">
            <CollapsibleTrigger
              render={
                <button
                  type="button"
                  className="flex w-full min-w-0 items-center gap-3 text-left"
                />
              }
            >
              <RowContent tx={tx} hasItems />
            </CollapsibleTrigger>
            <CollapsibleContent>
              <Separator className="mb-2" />
              <ul className="pb-2 text-sm sm:pl-7">
                {tx.items.map((it, idx) => (
                  <li
                    key={idx}
                    className="group/item flex items-baseline justify-between gap-4 py-1.5"
                  >
                    <span className="min-w-0 truncate">
                      {it.qty && it.qty > 1 && (
                        <span className="nums mr-1.5 text-muted-foreground">
                          {it.qty}×
                        </span>
                      )}
                      {it.name}
                    </span>
                    <span className="flex shrink-0 items-baseline gap-1.5">
                      {it.price != null && (
                        <span className="nums text-muted-foreground">
                          {formatIDR(it.price)}
                        </span>
                      )}
                      {onDeleteItem && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteItem(tx.id, idx);
                          }}
                          aria-label={`Delete ${it.name}`}
                          className="size-6 text-muted-foreground opacity-0 hover:bg-destructive/10 hover:text-destructive group-hover/item:opacity-100"
                        >
                          <IconTrash size={14} />
                        </Button>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </CollapsibleContent>
          </Collapsible>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <RowContent tx={tx} hasItems={false} />
          </div>
        )}

        {confirming ? (
          <span className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant="destructive"
              size="xs"
              onClick={() => onDelete(tx.id)}
            >
              Delete
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => setConfirming(false)}
            >
              Keep
            </Button>
          </span>
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => setConfirming(true)}
            aria-label={`Delete ${tx.merchant} expense`}
            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          >
            <IconTrash size={16} />
          </Button>
        )}
      </div>
    </li>
  );
}

function RowContent({ tx, hasItems }: { tx: Transaction; hasItems: boolean }) {
  return (
    <>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{tx.merchant}</span>
        <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
          <span>{tx.category}</span>
          <span aria-hidden>·</span>
          <span className="nums">{formatDate(tx.date)}</span>
        </span>
      </span>
      <span className="nums shrink-0 text-sm font-medium">{formatIDR(tx.total)}</span>
      {hasItems && (
        <IconChevronDown
          size={16}
          className="shrink-0 text-muted-foreground transition-transform duration-200 [[data-panel-open]_&]:rotate-180"
        />
      )}
    </>
  );
}
