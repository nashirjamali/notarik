import type { ButtonHTMLAttributes, ReactNode } from "react";

/**
 * Notarik Dashboard UI Kit — Button (Figma node 139:338).
 * Two variants (primary/secondary) × four sizes, with pressed/loading/disabled
 * states mapped to native `active:`/`disabled:` pseudo-classes and a `loading` prop.
 */
export type ButtonVariant = "primary" | "secondary";
export type ButtonSize = "lg" | "md" | "sm" | "xs";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
};

const SIZE_STYLES: Record<ButtonSize, string> = {
  lg: "h-[52px] gap-2 rounded-[12px] px-4 text-base tracking-[0.32px]",
  md: "h-12 gap-2 rounded-[12px] px-4 text-base tracking-[0.32px]",
  sm: "h-10 gap-1.5 rounded-[8px] px-4 text-xs tracking-[0.24px]",
  xs: "h-8 gap-1.5 rounded-[8px] px-4 text-xs tracking-[0.24px]",
};

const ICON_SIZE: Record<ButtonSize, number> = { lg: 20, md: 20, sm: 16, xs: 16 };
const SPINNER_SIZE: Record<ButtonSize, string> = {
  lg: "size-6",
  md: "size-6",
  sm: "size-5",
  xs: "size-3.5",
};

const VARIANT_STYLES: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-primary-ink hover:bg-primary-hover active:bg-primary-100 active:text-primary disabled:bg-grey-50 disabled:text-grey-200 disabled:hover:bg-grey-50",
  secondary:
    "border border-border bg-bg text-ink shadow-[0_4px_8px_-5px_rgba(0,0,0,0.15)] hover:bg-grey-25 active:border-ink disabled:border-border disabled:bg-bg disabled:text-grey-300 disabled:shadow-none disabled:hover:bg-bg",
};

export function Button({
  variant = "primary",
  size = "lg",
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  className,
  children,
  ...props
}: Props) {
  const iconSize = ICON_SIZE[size];

  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center font-semibold transition-colors duration-150 disabled:cursor-not-allowed ${SIZE_STYLES[size]} ${VARIANT_STYLES[variant]}${className ? ` ${className}` : ""}`}
      {...props}
    >
      {loading ? (
        <span
          aria-hidden
          className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${SPINNER_SIZE[size]}`}
        />
      ) : (
        <>
          {leftIcon && (
            <span aria-hidden className="inline-flex shrink-0" style={{ width: iconSize, height: iconSize }}>
              {leftIcon}
            </span>
          )}
          {children}
          {rightIcon && (
            <span aria-hidden className="inline-flex shrink-0" style={{ width: iconSize, height: iconSize }}>
              {rightIcon}
            </span>
          )}
        </>
      )}
    </button>
  );
}
