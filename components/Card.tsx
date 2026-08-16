import type { ReactNode } from "react";
import { Button } from "@/components/Button";
import { CardReceiveIcon, CardSendIcon, DotsVerticalIcon } from "@/components/icons";

export type CardTrend = "up" | "down";
export type CardVariant = "default" | "primary";

type Props = {
  variant?: CardVariant;
  label?: string;
  value?: string;
  change?: string;
  trend?: CardTrend;
  withIcon?: boolean;
  icon?: ReactNode;
  comparisonAmount?: string;
  comparisonSuffix?: string;
  description?: string;
  action?: string;
  onAction?: () => void;
  dark?: boolean;
  className?: string;
  onMenuClick?: () => void;
};

function ChangeBadge({
  change,
  trend,
  dark,
}: {
  change: string;
  trend: CardTrend;
  dark: boolean;
}) {
  const up = trend === "up";
  return (
    <span
      className={`inline-flex h-6 shrink-0 items-center justify-center rounded-[6px] border border-solid px-1 text-xs font-semibold tracking-[0.24px] ${
        up
          ? dark
            ? "border-success-100/20 bg-success-0/10 text-success-100"
            : "border-success-100/20 bg-success-0 text-success"
          : dark
            ? "border-danger/20 bg-error-0/10 text-danger"
            : "border-danger/10 bg-error-0 text-error-200"
      }`}
    >
      {change}
    </span>
  );
}

export function Card({
  variant = "default",
  label,
  value,
  change,
  trend = "up",
  withIcon = false,
  icon,
  comparisonAmount,
  comparisonSuffix = "compared to last month",
  description,
  action,
  onAction,
  dark = false,
  className,
  onMenuClick,
}: Props) {
  const resolvedLabel = label ?? (withIcon ? "Total Income" : "Total Balance");
  const resolvedValue =
    value ??
    (withIcon
      ? trend === "up"
        ? "$8,500.99"
        : "$4,200.56"
      : trend === "up"
        ? "$58,145.07"
        : "$11,200.56");
  const resolvedChange = change ?? (trend === "up" ? "+2.5%" : "+8%");
  const resolvedComparison =
    comparisonAmount ?? (withIcon ? (trend === "up" ? "+$2,812" : "-$2,625") : undefined);
  const resolvedIcon =
    icon ?? (trend === "up" ? <CardReceiveIcon size={20} /> : <CardSendIcon size={20} />);

  const shell =
    variant === "primary"
      ? "flex-row items-center bg-primary"
      : withIcon
      ? dark
        ? "flex-col items-start gap-4 border border-solid border-grey-700 bg-ink"
        : "flex-col items-start gap-4 border border-solid border-border bg-bg"
      : dark
        ? "flex-col items-start gap-2 border border-solid border-grey-700 bg-ink"
        : "flex-col items-start gap-2 bg-bg shadow-[0_4px_8px_-5px_rgba(0,0,0,0.15)] ring-1 ring-border";

  const menu = (
    <span aria-hidden className="inline-flex size-4 shrink-0 -rotate-90 overflow-clip text-grey-400">
      <DotsVerticalIcon size={16} />
    </span>
  );

  return (
    <div className={`flex overflow-clip rounded-[12px] p-4 ${shell}${className ? ` ${className}` : ""}`}>
      {variant === "primary" ? (
        <div className="flex w-full min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-base font-semibold tracking-[-0.32px] text-primary-ink">{resolvedLabel}</p>
            {description && (
              <p className="mt-0.5 text-xs tracking-[0.24px] text-primary-100">{description}</p>
            )}
          </div>
          {action && (
            <Button variant="secondary" size="sm" onClick={onAction}>
              {action}
            </Button>
          )}
        </div>
      ) : withIcon ? (
        <>
          <div className="flex w-full items-center gap-4">
            <p
              className={`min-w-0 flex-1 text-sm font-medium tracking-[0.28px] ${
                dark ? "text-grey-300" : "text-grey-500"
              }`}
            >
              {resolvedLabel}
            </p>
            <span
              aria-hidden
              className={`inline-flex shrink-0 items-center justify-center overflow-clip rounded-[8px] border border-solid p-2 shadow-[0_4px_8px_0_rgba(0,0,0,0.15)] ${
                dark ? "border-grey-700 text-grey-300" : "border-border text-primary"
              }`}
            >
              <span className="inline-flex size-5 overflow-clip">{resolvedIcon}</span>
            </span>
          </div>
          <div className="flex w-full items-center gap-2">
            <p
              className={`nums shrink-0 text-[32px] leading-[1.25] font-semibold tracking-[-0.64px] ${
                dark ? "text-grey-0" : "text-ink"
              }`}
            >
              {resolvedValue}
            </p>
            <ChangeBadge change={resolvedChange} trend={trend} dark={dark} />
          </div>
          {resolvedComparison && (
            <p className="w-full text-xs font-medium tracking-[0.24px] text-grey-400">
              <span className={`font-semibold ${dark ? "text-grey-0" : "text-ink"}`}>
                {resolvedComparison}
              </span>
              {` ${comparisonSuffix}`}
            </p>
          )}
        </>
      ) : (
        <>
          <div className="flex w-full items-center gap-3">
            <p
              className={`min-w-0 flex-1 text-xs tracking-[0.24px] ${
                dark ? "text-grey-300" : "text-grey-500"
              }`}
            >
              {resolvedLabel}
            </p>
            {onMenuClick ? (
              <button
                type="button"
                aria-label="More"
                onClick={onMenuClick}
                className="inline-flex size-4 shrink-0 cursor-pointer items-center justify-center text-grey-400 transition-colors duration-150 hover:text-ink"
              >
                {menu}
              </button>
            ) : (
              menu
            )}
          </div>
          <div className="flex w-full items-center gap-2">
            <p
              className={`nums shrink-0 text-2xl leading-[1.3] font-semibold tracking-[-0.48px] ${
                dark ? "text-grey-0" : "text-ink"
              }`}
            >
              {resolvedValue}
            </p>
            <ChangeBadge change={resolvedChange} trend={trend} dark={dark} />
          </div>
        </>
      )}
    </div>
  );
}
