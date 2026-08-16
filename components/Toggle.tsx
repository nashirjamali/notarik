"use client";

import type { ButtonHTMLAttributes } from "react";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> & {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

export function Toggle({
  checked = false,
  onCheckedChange,
  disabled,
  className,
  onClick,
  ...props
}: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) onCheckedChange?.(!checked);
      }}
      className={`inline-flex h-6 w-9 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-150 focus-visible:outline-none focus-visible:shadow-[0_0_0_1px_var(--color-primary),0_0_0_2px_var(--color-bg),0_0_0_3px_rgb(111_69_229/0.32)] disabled:cursor-not-allowed disabled:bg-bg disabled:shadow-[inset_0_0_0_1px_var(--color-grey-25)] ${
        checked
          ? "justify-end bg-primary hover:bg-primary-200 disabled:hover:bg-bg"
          : "justify-start bg-grey-50 hover:bg-grey-100 disabled:hover:bg-bg"
      }${className ? ` ${className}` : ""}`}
      {...props}
    >
      <span
        aria-hidden
        className={`size-4 rounded-full shadow-[0_1px_2px_rgb(0_0_0/0.12)] transition-transform duration-150 ${
          disabled ? "bg-grey-200 shadow-none" : "bg-white"
        }`}
      />
    </button>
  );
}
