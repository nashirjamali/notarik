"use client";

import { CATEGORIES, type Category } from "@/lib/types";
import { CATEGORY_META } from "@/lib/categories";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

type Props = {
  value: Category;
  onChange: (c: Category) => void;
};

export function CategoryPicker({ value, onChange }: Props) {
  return (
    <ToggleGroup
      value={[value]}
      onValueChange={(next) => {
        const selected = next[0] as Category | undefined;
        if (selected) onChange(selected);
      }}
      variant="outline"
      spacing={0}
      className="flex-wrap"
      aria-label="Category"
    >
      {CATEGORIES.map((cat) => (
        <ToggleGroupItem
          key={cat}
          value={cat}
          className={cn(
            "gap-2 rounded-full px-3 py-1.5 data-[state=on]:border-primary data-[state=on]:bg-primary/10 data-[state=on]:font-medium",
          )}
        >
          <span
            className="size-2.5 rounded-full"
            style={{ backgroundColor: CATEGORY_META[cat].color }}
            aria-hidden
          />
          {cat}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
