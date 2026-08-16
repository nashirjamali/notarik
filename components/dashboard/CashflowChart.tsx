"use client";

import { formatIDR } from "@/lib/format";

type Point = { day: number; total: number };

export function CashflowChart({ points, label }: { points: Point[]; label: string }) {
  const width = 720;
  const height = 168;
  const padX = 8;
  const padY = 12;
  const max = Math.max(...points.map((p) => p.total), 1);
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;
  const step = points.length > 1 ? innerW / (points.length - 1) : innerW;

  const coords = points.map((p, i) => {
    const x = padX + i * step;
    const y = padY + innerH - (p.total / max) * innerH;
    return { x, y, ...p };
  });

  const line = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
  const area = `${line} L ${coords[coords.length - 1]?.x ?? padX} ${padY + innerH} L ${padX} ${padY + innerH} Z`;
  const peak = coords.reduce((best, c) => (c.total > best.total ? c : best), coords[0]);

  if (points.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted">No spend in this range yet.</p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-[140px] w-full overflow-visible lg:h-[168px]"
        role="img"
        aria-label={label}
      >
        <path d={area} fill="var(--color-primary-50)" />
        <path
          d={line}
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {peak && peak.total > 0 && (
          <>
            <circle cx={peak.x} cy={peak.y} r="4" fill="var(--color-primary)" />
            <foreignObject x={Math.min(peak.x - 70, width - 150)} y={Math.max(peak.y - 36, 0)} width="140" height="32">
              <div className="flex justify-center">
                <span className="nums rounded-[6px] bg-ink px-2 py-1 text-[11px] font-semibold text-bg">
                  {formatIDR(peak.total)}
                </span>
              </div>
            </foreignObject>
          </>
        )}
      </svg>
      <div className="flex justify-between text-xs tracking-[0.24px] text-grey-400">
        <span>{points[0] ? `${points[0].day}` : ""}</span>
        <span>{points[Math.floor(points.length / 2)]?.day}</span>
        <span>{points[points.length - 1]?.day}</span>
      </div>
    </div>
  );
}
