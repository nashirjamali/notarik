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
import { CategoryPicker } from "./CategoryPicker";

type Props = {
  result: ExtractionResult;
  preview: string;
  onSave: (tx: Transaction) => void | Promise<void>;
  onRetake: () => void;
  manual?: boolean;
};

export function ReviewCard({ result, preview, onSave, onRetake, manual }: Props) {
  const totalRef = useRef<HTMLInputElement>(null);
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
  const totalUnread = !manual && result.total == null;
  const dateUnread = !manual && result.date == null;
  const merchantUnread = !manual && result.merchant == null;

  const canSave = merchant.trim().length > 0 && total != null && total > 0;

  const itemsTotal = useMemo(
    () => items.reduce((sum, it) => sum + (it.price ?? 0), 0),
    [items],
  );

  useEffect(() => {
    if (totalUnread) totalRef.current?.focus();
  }, [totalUnread]);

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
    <div className="flex flex-col gap-8">
      <div
        className={cn(
          "grid gap-8",
          !manual &&
            preview &&
            "sm:grid-cols-[9rem_minmax(0,1fr)] sm:items-start lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10",
        )}
      >
        {!manual && preview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt="The receipt you uploaded"
            className="mx-auto aspect-3/4 w-full max-w-36 rounded-xl border object-cover sm:mx-0 sm:max-w-none"
          />
        )}

        <div className="flex min-w-0 flex-col gap-6">
          <div className="rounded-2xl bg-muted/50 px-4 py-5 ring-offset-background focus-within:ring-2 focus-within:ring-ring/30 sm:px-5">
            <Label
              htmlFor="total"
              className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs font-medium text-muted-foreground"
            >
              Final total
              {totalUnread && (
                <span className="inline-flex items-center gap-1 text-destructive">
                  <IconAlertTriangle size={13} stroke={1.6} />
                  not read — please enter
                </span>
              )}
            </Label>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-xl text-muted-foreground">Rp</span>
              <Input
                ref={totalRef}
                id="total"
                inputMode="numeric"
                value={total != null ? formatAmount(total) : ""}
                onChange={(e) => setTotalText(e.target.value.replace(/[^\d]/g, ""))}
                placeholder="0"
                aria-invalid={!canSave && totalText.length > 0}
                className="nums h-auto border-0 bg-transparent p-0 text-3xl font-semibold tracking-tight shadow-none ring-0 focus-visible:ring-0 sm:text-4xl"
              />
            </div>
            <p className="mt-2 text-pretty text-xs leading-relaxed text-muted-foreground">
              Make sure this is the amount paid — not the subtotal before tax &amp; service.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <Field label="Merchant" htmlFor="merchant" flagged={merchantUnread}>
              <Input
                id="merchant"
                value={merchant}
                onChange={(e) => setMerchant(e.target.value)}
                placeholder="Who you paid"
              />
            </Field>
            <Field label="Date" htmlFor="date" flagged={dateUnread} flagText="not read — using today">
              <Input
                id="date"
                type="date"
                value={date}
                max={todayISO()}
                onChange={(e) => setDate(e.target.value)}
                className="nums"
              />
            </Field>
          </div>

          <div>
            <Label className="mb-2 block text-xs font-medium text-muted-foreground">
              Category
            </Label>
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
                placeholder="Name this category (optional)"
                aria-label="Custom category name"
                className="mt-2"
              />
            )}
          </div>

          {manual ? (
            <div>
              <div className="mb-2 flex items-baseline justify-between gap-2">
                <Label className="text-xs font-medium text-muted-foreground">
                  Items <span className="font-normal">(optional)</span>
                </Label>
                {itemsTotal > 0 && (
                  <Button
                    type="button"
                    variant="link"
                    size="xs"
                    onClick={() => setTotalText(String(itemsTotal))}
                    className="nums h-auto p-0"
                  >
                    Sum {formatIDR(itemsTotal)} → set as total
                  </Button>
                )}
              </div>

              {items.length > 0 && (
                <ul className="mb-2 flex flex-col gap-2">
                  {items.map((it, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <Input
                        value={it.name}
                        onChange={(e) => updateItem(i, { name: e.target.value })}
                        placeholder="Item name"
                        aria-label={`Item ${i + 1} name`}
                        className="flex-1"
                      />
                      <div className="flex items-center gap-1 rounded-xl border bg-card px-2.5 py-1">
                        <span className="text-sm text-muted-foreground">Rp</span>
                        <Input
                          inputMode="numeric"
                          value={it.price != null ? formatAmount(it.price) : ""}
                          onChange={(e) =>
                            updateItem(i, {
                              price: parseAmount(e.target.value) ?? undefined,
                            })
                          }
                          placeholder="0"
                          aria-label={`Item ${i + 1} price`}
                          className="nums h-8 w-24 border-0 bg-transparent p-0 text-right shadow-none ring-0 focus-visible:ring-0"
                        />
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setItems((prev) => prev.filter((_, j) => j !== i))}
                        aria-label={`Remove item ${i + 1}`}
                        className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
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
                Add item
              </Button>
            </div>
          ) : (
            items.length > 0 && (
              <Collapsible open={itemsOpen} onOpenChange={setItemsOpen}>
                <div className="overflow-hidden rounded-xl border">
                  <CollapsibleTrigger
                    render={
                      <Button
                        variant="ghost"
                        className="h-auto min-h-11 w-full justify-between rounded-none px-4 py-3"
                      />
                    }
                  >
                    <span className="text-sm font-medium">
                      {items.length} item{items.length > 1 ? "s" : ""}
                    </span>
                    <span className="flex items-center gap-2 text-muted-foreground">
                      {itemsTotal > 0 && (
                        <span className="nums text-xs">{formatIDR(itemsTotal)}</span>
                      )}
                      <IconChevronDown
                        size={18}
                        stroke={1.6}
                        className={cn(
                          "transition-transform duration-200 ease-out motion-reduce:transition-none",
                          itemsOpen && "rotate-180",
                        )}
                      />
                    </span>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <Separator />
                    <ul className="px-4 py-2.5 text-sm">
                      {items.map((it, i) => (
                        <li
                          key={i}
                          className="flex items-baseline justify-between gap-4 py-1.5"
                        >
                          <span>
                            {it.qty && it.qty > 1 && (
                              <span className="nums mr-1.5 text-muted-foreground">
                                {it.qty}×
                              </span>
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
                </div>
              </Collapsible>
            )
          )}
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-6 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onRetake} disabled={saving}>
          {manual ? "Cancel" : "Start over"}
        </Button>
        <Button type="button" onClick={handleSave} disabled={!canSave || saving}>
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

function Field({
  label,
  htmlFor,
  flagged,
  flagText = "not read",
  children,
}: {
  label: string;
  htmlFor: string;
  flagged?: boolean;
  flagText?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label
        htmlFor={htmlFor}
        className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs font-medium text-muted-foreground"
      >
        {label}
        {flagged && (
          <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
            <IconAlertTriangle size={12} stroke={1.6} /> {flagText}
          </span>
        )}
      </Label>
      {children}
    </div>
  );
}
