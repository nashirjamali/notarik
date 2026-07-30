"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  IconAlertTriangle,
  IconCheck,
  IconChevronDown,
  IconLoader2,
  IconPlus,
  IconX,
} from "@tabler/icons-react";
import type { ExtractionResult, Item, Transaction } from "@/lib/types";
import { formatAmount, formatIDR, parseAmount, todayISO } from "@/lib/format";
import { newId } from "@/lib/id";
import { CategoryPicker } from "@/components/CategoryPicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

type Props = {
  result: ExtractionResult;
  preview: string;
  manual?: boolean;
  onSave: (tx: Transaction) => void | Promise<void>;
  onDiscard: () => void;
};

export function ExpenseComposer({ result, preview, manual, onSave, onDiscard }: Props) {
  const amountRef = useRef<HTMLInputElement>(null);
  const [merchant, setMerchant] = useState(result.merchant ?? "");
  const [date, setDate] = useState(result.date ?? todayISO());
  const [totalText, setTotalText] = useState(
    result.total != null ? String(result.total) : "",
  );
  const [category, setCategory] = useState(result.category);
  const [customCategory, setCustomCategory] = useState("");
  const [itemsOpen, setItemsOpen] = useState(false);
  const [items, setItems] = useState<Item[]>(result.items);
  const [saving, setSaving] = useState(false);

  const total = parseAmount(totalText);
  const needsAmount = !manual && result.total == null;
  const needsMerchant = !manual && result.merchant == null;
  const needsDate = !manual && result.date == null;
  const canSave = merchant.trim().length > 0 && total != null && total > 0;

  const itemsTotal = useMemo(
    () => items.reduce((sum, it) => sum + (it.price ?? 0), 0),
    [items],
  );

  useEffect(() => {
    if (needsAmount) amountRef.current?.focus();
  }, [needsAmount]);

  function updateItem(index: number, patch: Partial<Item>) {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, ...patch } : it)));
  }

  async function handleSave() {
    if (!canSave || total == null || saving) return;
    setSaving(true);
    try {
      const cleanItems = items.filter((it) => it.name.trim().length > 0);
      await onSave({
        id: newId(),
        merchant: merchant.trim(),
        date,
        total,
        currency: "IDR",
        category:
          category === "Other" && customCategory.trim() ? customCategory.trim() : category,
        items: cleanItems,
        createdAt: new Date().toISOString(),
        imageThumb: preview,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-1 flex-col gap-0 overflow-y-auto">
        {!manual && preview && (
          <div className="border-b border-border bg-muted/30 px-5 py-4 sm:px-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Receipt source"
              className="mx-auto max-h-28 rounded-lg border object-contain sm:mx-0"
            />
          </div>
        )}

        <div className="border-b border-border px-5 py-6 ring-offset-background focus-within:ring-2 focus-within:ring-ring/30 sm:px-6">
          <Label htmlFor="expense-amount" className="text-xs font-medium text-muted-foreground">
            Amount paid
            {needsAmount && (
              <span className="ml-2 inline-flex items-center gap-1 text-destructive">
                <IconAlertTriangle size={12} stroke={1.6} />
                required
              </span>
            )}
          </Label>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-lg text-muted-foreground">Rp</span>
            <Input
              ref={amountRef}
              id="expense-amount"
              inputMode="numeric"
              value={total != null ? formatAmount(total) : ""}
              onChange={(e) => setTotalText(e.target.value.replace(/[^\d]/g, ""))}
              placeholder="0"
              aria-invalid={needsAmount || (!canSave && totalText.length > 0)}
              className="nums h-auto flex-1 border-0 bg-transparent p-0 text-4xl font-semibold tracking-tight shadow-none ring-0 focus-visible:ring-0"
            />
          </div>
        </div>

        <div className="grid gap-5 px-5 py-6 lg:grid-cols-2 sm:px-6">
          <ComposerField label="Merchant" htmlFor="expense-merchant" warn={needsMerchant}>
            <Input
              id="expense-merchant"
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              placeholder="Store or vendor"
            />
          </ComposerField>
          <ComposerField
            label="Date"
            htmlFor="expense-date"
            warn={needsDate}
            warnText="defaulting to today"
          >
            <Input
              id="expense-date"
              type="date"
              value={date}
              max={todayISO()}
              onChange={(e) => setDate(e.target.value)}
              className="nums"
            />
          </ComposerField>
        </div>

        <div className="border-t border-border px-5 py-6 sm:px-6">
          <Label className="mb-3 block text-xs font-medium text-muted-foreground">Category</Label>
          <CategoryPicker
            value={category}
            onChange={(c) => {
              setCategory(c);
              if (c !== "Other") setCustomCategory("");
            }}
          />
          {category === "Other" && (
            <Input
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              placeholder="Custom category (optional)"
              aria-label="Custom category"
              className="mt-3"
            />
          )}
        </div>

        {manual ? (
          <div className="border-t border-border px-5 py-6 sm:px-6">
            <div className="mb-3 flex items-baseline justify-between gap-2">
              <Label className="text-xs font-medium text-muted-foreground">
                Line items <span className="font-normal">(optional)</span>
              </Label>
              {itemsTotal > 0 && (
                <Button
                  type="button"
                  variant="link"
                  size="xs"
                  onClick={() => setTotalText(String(itemsTotal))}
                  className="nums h-auto p-0"
                >
                  Use sum {formatIDR(itemsTotal)}
                </Button>
              )}
            </div>
            {items.length > 0 && (
              <ul className="mb-3 space-y-2">
                {items.map((it, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <Input
                      value={it.name}
                      onChange={(e) => updateItem(i, { name: e.target.value })}
                      placeholder="Item"
                      aria-label={`Item ${i + 1}`}
                      className="flex-1"
                    />
                    <div className="flex items-center gap-1 rounded-xl border bg-card px-2 py-1">
                      <span className="text-xs text-muted-foreground">Rp</span>
                      <Input
                        inputMode="numeric"
                        value={it.price != null ? formatAmount(it.price) : ""}
                        onChange={(e) =>
                          updateItem(i, { price: parseAmount(e.target.value) ?? undefined })
                        }
                        placeholder="0"
                        aria-label={`Price ${i + 1}`}
                        className="nums h-7 w-20 border-0 bg-transparent p-0 text-right shadow-none ring-0 focus-visible:ring-0"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setItems((prev) => prev.filter((_, j) => j !== i))}
                      aria-label={`Remove item ${i + 1}`}
                    >
                      <IconX size={16} stroke={1.6} />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setItems((prev) => [...prev, { name: "" }])}
              className="border-dashed"
            >
              <IconPlus size={16} stroke={1.6} />
              Add line
            </Button>
          </div>
        ) : (
          items.length > 0 && (
            <div className="border-t border-border px-5 py-4 sm:px-6">
              <Collapsible open={itemsOpen} onOpenChange={setItemsOpen}>
                <CollapsibleTrigger
                  render={
                    <Button
                      variant="ghost"
                      className="h-auto min-h-10 w-full justify-between px-0"
                    />
                  }
                >
                  <span className="text-sm font-medium">
                    {items.length} line item{items.length > 1 ? "s" : ""} detected
                  </span>
                  <span className="flex items-center gap-2 text-muted-foreground">
                    {itemsTotal > 0 && (
                      <span className="nums text-xs">{formatIDR(itemsTotal)}</span>
                    )}
                    <IconChevronDown
                      size={18}
                      stroke={1.6}
                      className={cn(
                        "transition-transform duration-200 motion-reduce:transition-none",
                        itemsOpen && "rotate-180",
                      )}
                    />
                  </span>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <Separator className="my-2" />
                  <ul className="space-y-2 text-sm">
                    {items.map((it, i) => (
                      <li key={i} className="flex justify-between gap-4">
                        <span className="text-foreground">
                          {it.qty && it.qty > 1 && (
                            <span className="nums mr-1 text-muted-foreground">{it.qty}×</span>
                          )}
                          {it.name}
                        </span>
                        {it.price != null && (
                          <span className="nums shrink-0 text-muted-foreground">
                            {formatIDR(it.price)}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </CollapsibleContent>
              </Collapsible>
            </div>
          )
        )}
      </div>

      <div className="flex shrink-0 flex-col-reverse gap-2.5 border-t border-border bg-card px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
        <Button type="button" variant="outline" onClick={onDiscard} disabled={saving} className="min-h-11">
          Discard
        </Button>
        <Button
          type="button"
          onClick={handleSave}
          disabled={!canSave || saving}
          className="min-h-11"
        >
          {saving ? (
            <IconLoader2 size={18} stroke={1.6} className="animate-spin" />
          ) : (
            <IconCheck size={18} stroke={1.6} />
          )}
          {saving ? "Saving…" : "Save expense"}
        </Button>
      </div>
    </div>
  );
}

function ComposerField({
  label,
  htmlFor,
  warn,
  warnText = "not detected",
  children,
}: {
  label: string;
  htmlFor: string;
  warn?: boolean;
  warnText?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor} className="text-xs font-medium text-muted-foreground">
        {label}
        {warn && (
          <span className="ml-2 inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
            <IconAlertTriangle size={12} stroke={1.6} />
            {warnText}
          </span>
        )}
      </Label>
      {children}
    </div>
  );
}
