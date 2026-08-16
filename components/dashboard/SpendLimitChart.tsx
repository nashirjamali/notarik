"use client";

import { formatIDR } from "@/lib/format";

type Point = { day: number; total: number };

export function SpendLimitChart({
  points,
  limit,
  label,
}: {
  points: Point[];
  limit: number | null;
  label: string;
}) {
  const width = 720;
  const height = 200;
  const padX = 8;
  const padY = 16;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;
  const cumulative = points.reduce<{ day: number; total: number }[]>((acc, p) => {
    const prev = acc[acc.length - 1]?.total ?? 0;
    acc.push({ day: p.day, total: prev + p.total });
    return acc;
  }, []);
  const maxSpend = Math.max(...cumulative.map((p) => p.total), 1);
  const maxY = Math.max(maxSpend, limit ?? 0, 1);
  const step = cumulative.length > 1 ? innerW / (cumulative.length - 1) : innerW;
  const coords = cumulative.map((p, i) => ({
    x: padX + i * step,
    y: padY + innerH - (p.total / maxY) * innerH,
    ...p,
  }));
  const line = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
  const area = `${line} L ${coords[coords.length - 1]?.x ?? padX} ${padY + innerH} L ${padX} ${padY + innerH} Z`;
  const limitY = limit != null && limit > 0 ? padY + innerH - (limit / maxY) * innerH : null;

  if (points.length === 0) {
    return <p className="py-10 text-center text-sm tracking-[0.28px] text-muted">No spend in this range yet.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-[160px] w-full overflow-visible lg:h-[180px]"
        role="img"
        aria-label={label}
      >
        {limitY != null && (
          <line
            x1={padX}
            x2={width - padX}
            y1={limitY}
            y2={limitY}
            stroke="var(--color-grey-300)"
            strokeWidth="1.5"
            strokeDasharray="6 6"
          />
        )}
        <path d={area} fill="var(--color-primary-50)" />
        <path
          d={line}
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
      <div className="flex items-center justify-between text-xs tracking-[0.24px] text-grey-400">
        <span>Day {points[0]?.day}</span>
        <span className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-primary" />
            Spend
          </span>
          {limit != null && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-px w-3 border-t border-dashed border-grey-300" />
              Limit {formatIDR(limit)}
            </span>
          )}
        </span>
        <span>Day {points[points.length - 1]?.day}</span>
      </div>
    </div>
  );
}
