"use client";

import { useEffect, useRef, type InputHTMLAttributes } from "react";
import { CheckIcon, MinusIcon } from "@/components/icons";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size"> & {
  indeterminate?: boolean;
};

const BOX =
  "pointer-events-none flex size-4 items-center justify-center rounded-[3px] bg-bg text-white shadow-[0_1px_2px_0_rgb(164_172_185_/_0.4)] ring-1 ring-grey-200 " +
  "peer-enabled:peer-hover:shadow-[0_1px_2px_0_rgb(102_109_128_/_0.4)] peer-enabled:peer-hover:ring-grey-300 " +
  "peer-focus-visible:shadow-[0_1px_2px_0_rgb(111_69_229_/_0.5),0_0_0_1px_var(--color-primary),0_0_0_2px_var(--color-bg),0_0_0_3px_rgb(111_69_229_/_0.5)] peer-focus-visible:ring-0 " +
  "peer-checked:bg-primary peer-checked:shadow-none peer-checked:ring-1 peer-checked:ring-primary peer-checked:[&_svg]:opacity-100 " +
  "peer-checked:peer-focus-visible:shadow-[0_1px_2px_0_rgb(111_69_229_/_0.5),0_0_0_1px_var(--color-primary),0_0_0_2px_var(--color-bg),0_0_0_3px_rgb(111_69_229_/_0.5)] peer-checked:peer-focus-visible:ring-0 " +
  "data-[indeterminate]:bg-primary data-[indeterminate]:shadow-none data-[indeterminate]:ring-primary data-[indeterminate]:[&_svg]:opacity-100 " +
  "peer-disabled:bg-grey-25 peer-disabled:text-grey-200 peer-disabled:shadow-none peer-disabled:ring-border";

export function Checkbox({ className, disabled, indeterminate = false, checked, ...props }: Props) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <span className={`relative inline-flex size-6 shrink-0 items-center justify-center${className ? ` ${className}` : ""}`}>
      <input
        ref={ref}
        type="checkbox"
        disabled={disabled}
        checked={checked}
        className="peer absolute inset-0 z-10 cursor-pointer appearance-none focus-visible:outline-none disabled:cursor-not-allowed"
        {...props}
      />
      <span
        aria-hidden
        data-indeterminate={indeterminate || undefined}
        className={BOX}
      >
        {indeterminate ? <MinusIcon size={12} /> : <CheckIcon size={12} className="opacity-0" />}
      </span>
    </span>
  );
}
