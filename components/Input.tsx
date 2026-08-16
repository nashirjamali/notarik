"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { AlertIcon, EyeIcon, EyeOffIcon } from "@/components/icons";

export type InputSize = "md" | "lg";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  size?: InputSize;
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
};

const SIZE_STYLES: Record<InputSize, string> = {
  md: "h-12 rounded-[8px] py-1.5",
  lg: "h-[52px] rounded-[10px] py-2",
};

const FIELD_FOCUS =
  "focus-within:border-transparent focus-within:bg-bg focus-within:shadow-[0_1px_2px_0_rgb(111_69_229_/_0.4),0_0_0_1px_var(--color-primary),0_0_0_2px_var(--color-bg),0_0_0_3px_rgb(111_69_229_/_0.32)]";

const FIELD_ERROR =
  "border-transparent shadow-[0_1px_2px_0_rgb(150_19_44_/_0.32),0_0_0_1px_var(--color-danger),0_0_0_2px_var(--color-bg),0_0_0_3px_rgb(223_28_65_/_0.24)]";

export function Input({
  size = "md",
  label,
  hint,
  error,
  leftIcon,
  rightIcon,
  className,
  disabled,
  type = "text",
  id: idProp,
  ...props
}: Props) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const hintId = `${id}-hint`;
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const inputType = isPassword && visible ? "text" : type;
  const message = error || hint;

  return (
    <div className={`flex w-full flex-col gap-1${className ? ` ${className}` : ""}`}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium tracking-[0.28px] text-grey-500">
          {label}
        </label>
      )}
      <div className="flex w-full flex-col gap-1.5">
        <div
          className={`group/field flex w-full items-center gap-3 overflow-clip border border-solid px-3 ${SIZE_STYLES[size]} ${
            error
              ? `bg-bg ${FIELD_ERROR}`
              : `border-border bg-bg hover:bg-grey-25 has-disabled:bg-grey-25 has-disabled:hover:bg-grey-25 ${FIELD_FOCUS}`
          }`}
        >
          {leftIcon && (
            <span
              aria-hidden
              className="inline-flex size-5 shrink-0 overflow-clip text-grey-400 group-has-disabled/field:text-grey-200"
            >
              {leftIcon}
            </span>
          )}
          <input
            id={id}
            type={inputType}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={message ? hintId : undefined}
            className="peer min-w-0 flex-1 bg-transparent text-base font-medium tracking-[0.32px] text-ink outline-none placeholder:text-grey-300 disabled:cursor-not-allowed disabled:text-grey-200 disabled:placeholder:text-grey-200 focus-visible:outline-none"
            {...props}
          />
          {isPassword && !rightIcon ? (
            <button
              type="button"
              tabIndex={-1}
              disabled={disabled}
              aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => setVisible((v) => !v)}
              className="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center overflow-clip text-grey-400 transition-colors duration-150 hover:text-ink disabled:cursor-not-allowed disabled:text-grey-200 focus-visible:outline-none"
            >
              {visible ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
            </button>
          ) : (
            rightIcon && (
              <span aria-hidden className="inline-flex size-5 shrink-0 overflow-clip text-grey-400">
                {rightIcon}
              </span>
            )
          )}
        </div>
        {message && (
          <p
            id={hintId}
            className={`flex items-center gap-1 py-0.5 text-xs tracking-[0.24px] ${
              error ? "text-danger" : disabled ? "text-grey-300" : "text-grey-400"
            }`}
          >
            {error && <AlertIcon size={16} className="shrink-0" />}
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
