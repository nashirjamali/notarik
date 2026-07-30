"use client";

import type { Period } from "@/lib/recap";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Props = {
  months: { key: string; label: string }[];
  value: Period;
  onChange: (next: Period) => void;
};

export function MonthSelector({ months, value, onChange }: Props) {
  return (
    <div className="flex items-center gap-2.5">
      <Label className="text-muted-foreground">Showing</Label>
      <Select value={value} onValueChange={(v) => onChange(v as Period)}>
        <SelectTrigger className="nums w-fit" aria-label="Period to show">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All time</SelectItem>
          {months.map((m) => (
            <SelectItem key={m.key} value={m.key}>
              {m.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
