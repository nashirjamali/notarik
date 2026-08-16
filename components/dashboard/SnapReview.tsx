"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Radio } from "@/components/Radio";
import { PlusIcon, XIcon } from "@/components/icons";
import { formatAmount, formatIDR, parseAmount, todayISO } from "@/lib/format";
import { newId } from "@/lib/id";
import { CATEGORIES, type ExtractionResult, type Item, type Transaction } from "@/lib/types";

type Props = {
  result: ExtractionResult;
  preview: string;
  onSave: (tx: Transaction) => void;
  onRetake: () => void;
  manual?: boolean;
};

export function SnapReview({ result, preview, onSave, onRetake, manual }: Props) {
  const [merchant, setMerchant] = useState(result.merchant ?? "");
  const [date, setDate] = useState(result.date ?? todayISO());
  const [totalText, setTotalText] = useState(result.total != null ? String(result.total) : "");
  const [category, setCategory] = useState(result.category);
  const [itemsOpen, setItemsOpen] = useState(manual);
  const [items, setItems] = useState<Item[]>(result.items);

  const total = parseAmount(totalText);
  const canSave = merchant.trim().length > 0 && total != null && total > 0;
  const itemsTotal = useMemo(
    () => items.reduce((sum, it) => sum + (it.price ?? 0), 0),
    [items],
  );

  function updateItem(index: number, patch: Partial<Item>) {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, ...patch } : it)));
  }

  function handleSave() {
    if (!canSave || total == null) return;
    onSave({
      id: newId(),
      merchant: merchant.trim(),
      date,
      total,
      currency: "IDR",
      category,
      items: items.filter((it) => it.name.trim().length > 0),
      createdAt: new Date().toISOString(),
      imageThumb: preview || undefined,
    });
  }

  return (
    <div className={manual ? "flex min-h-0 flex-1 flex-col gap-5" : "grid min-h-0 flex-1 gap-5 lg:grid-cols-[minmax(240px,340px)_minmax(0,1fr)] lg:gap-6"}>
      {!manual && preview && (
        <img
          src={preview}
          alt="The receipt you uploaded"
          className="hidden h-full max-h-[calc(100dvh-10rem)] w-full rounded-[12px] border border-solid border-border object-cover lg:block"
        />
      )}
      <div className="flex min-h-0 flex-col gap-5 overflow-auto">
        <div>
          <h2 className="text-lg font-semibold tracking-[-0.32px] text-ink">
            {manual ? "Add an expense" : "Check the details"}
          </h2>
          <p className="mt-1 text-sm tracking-[0.28px] text-muted">
            {manual
              ? "Type the details, then save."
              : "We read this from your receipt. Fix anything that’s off, then save."}
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {!manual && preview && (
            <img
              src={preview}
              alt="The receipt you uploaded"
              className="h-40 w-full rounded-[12px] border border-solid border-border object-cover lg:hidden"
            />
          )}
          <Input
            label="Final total"
            inputMode="numeric"
            value={total != null ? formatAmount(total) : ""}
            onChange={(e) => setTotalText(e.target.value.replace(/[^\d]/g, ""))}
            placeholder="0"
            hint="Amount paid — not the subtotal before tax and service."
            error={!manual && result.total == null ? "Not read — please enter" : undefined}
            leftIcon={<span className="text-sm font-semibold text-grey-400">Rp</span>}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Merchant"
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              placeholder="Who you paid"
              error={!manual && result.merchant == null ? "Not read" : undefined}
            />
            <Input
              label="Date"
              type="date"
              value={date}
              max={todayISO()}
              onChange={(e) => setDate(e.target.value)}
              hint={!manual && result.date == null ? "Not read — using today" : undefined}
            />
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className="text-sm font-medium tracking-[0.28px] text-grey-500">Category</legend>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <label
                  key={c}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-[8px] border border-solid px-3 py-2 text-sm tracking-[0.28px] ${
                    category === c
                      ? "border-primary bg-primary-soft font-semibold text-ink"
                      : "border-border bg-bg text-muted hover:bg-grey-25 hover:text-ink"
                  }`}
                >
                  <Radio
                    name="category"
                    value={c}
                    checked={category === c}
                    onChange={() => setCategory(c)}
                  />
                  {c}
                </label>
              ))}
            </div>
          </fieldset>

          {manual ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium tracking-[0.28px] text-grey-500">Items (optional)</p>
                {itemsTotal > 0 && (
                  <button
                    type="button"
                    onClick={() => setTotalText(String(itemsTotal))}
                    className="nums text-xs font-semibold tracking-[0.24px] text-primary hover:text-primary-hover"
                  >
                    Sum {formatIDR(itemsTotal)} → set as total
                  </button>
                )}
              </div>
              {items.map((it, i) => (
                <div key={i} className="flex items-start gap-2">
                  <Input
                    value={it.name}
                    onChange={(e) => updateItem(i, { name: e.target.value })}
                    placeholder="Item name"
                    aria-label={`Item ${i + 1} name`}
                  />
                  <Input
                    className="w-32 shrink-0"
                    inputMode="numeric"
                    value={it.price != null ? formatAmount(it.price) : ""}
                    onChange={(e) =>
                      updateItem(i, { price: parseAmount(e.target.value) ?? undefined })
                    }
                    placeholder="0"
                    aria-label={`Item ${i + 1} price`}
                  />
                  <button
                    type="button"
                    onClick={() => setItems((prev) => prev.filter((_, j) => j !== i))}
                    aria-label={`Remove item ${i + 1}`}
                    className="mt-7 inline-flex size-10 shrink-0 items-center justify-center rounded-[8px] text-grey-400 hover:bg-error-0 hover:text-danger"
                  >
                    <XIcon size={16} />
                  </button>
                </div>
              ))}
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<PlusIcon size={16} />}
                onClick={() => setItems((prev) => [...prev, { name: "" }])}
              >
                Add item
              </Button>
            </div>
          ) : (
            items.length > 0 && (
              <div className="overflow-clip rounded-[12px] border border-solid border-border">
                <button
                  type="button"
                  onClick={() => setItemsOpen((o) => !o)}
                  aria-expanded={itemsOpen}
                  className="flex w-full items-center justify-between gap-2 px-4 py-3 text-sm font-medium tracking-[0.28px] text-ink hover:bg-grey-25"
                >
                  <span>
                    {items.length} item{items.length > 1 ? "s" : ""}
                  </span>
                  {itemsTotal > 0 && (
                    <span className="nums text-xs text-muted">{formatIDR(itemsTotal)}</span>
                  )}
                </button>
                {itemsOpen && (
                  <ul className="border-t border-border px-4 py-2.5 text-sm">
                    {items.map((it, i) => (
                      <li key={i} className="flex items-baseline justify-between gap-4 py-1.5">
                        <span className="text-ink">
                          {it.qty && it.qty > 1 && (
                            <span className="nums mr-1.5 text-muted">{it.qty}×</span>
                          )}
                          {it.name}
                        </span>
                        {it.price != null && (
                          <span className="nums shrink-0 text-muted">{formatIDR(it.price)}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" size="sm" onClick={onRetake}>
            {manual ? "Cancel" : "Start over"}
          </Button>
          <Button variant="primary" size="sm" onClick={handleSave} disabled={!canSave}>
            Save expense
          </Button>
        </div>
      </div>
    </div>
  );
}
