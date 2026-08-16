import type { InputHTMLAttributes } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size">;

const DOT =
  "flex size-4 items-center justify-center rounded-full bg-bg shadow-[0_1px_2px_0_rgb(164_172_185_/_0.4)] ring-1 ring-grey-200 " +
  "peer-enabled:peer-hover:shadow-[0_1px_2px_0_rgb(102_109_128_/_0.4)] peer-enabled:peer-hover:ring-grey-300 " +
  "peer-focus-visible:shadow-[0_1px_2px_0_rgb(111_69_229_/_0.5),0_0_0_1px_var(--color-primary),0_0_0_2px_var(--color-bg),0_0_0_3px_rgb(111_69_229_/_0.5)] peer-focus-visible:ring-0 " +
  "peer-checked:bg-primary peer-checked:shadow-none peer-checked:ring-1 peer-checked:ring-primary " +
  "peer-checked:peer-focus-visible:shadow-[0_1px_2px_0_rgb(111_69_229_/_0.5),0_0_0_1px_var(--color-primary),0_0_0_2px_var(--color-bg),0_0_0_3px_rgb(111_69_229_/_0.5)] peer-checked:peer-focus-visible:ring-0 " +
  "peer-disabled:bg-grey-25 peer-disabled:shadow-none peer-disabled:ring-border " +
  "after:size-1.5 after:rounded-full after:bg-transparent after:content-[''] " +
  "peer-checked:after:bg-white peer-disabled:after:bg-grey-200";

export function Radio({ className, disabled, ...props }: Props) {
  return (
    <span className={`relative inline-flex size-6 shrink-0 items-center justify-center${className ? ` ${className}` : ""}`}>
      <input
        type="radio"
        disabled={disabled}
        className="peer absolute inset-0 z-10 cursor-pointer appearance-none focus-visible:outline-none disabled:cursor-not-allowed"
        {...props}
      />
      <span aria-hidden className={`pointer-events-none ${DOT}`} />
    </span>
  );
}
