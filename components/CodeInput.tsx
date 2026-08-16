"use client";

import { useRef, type ClipboardEvent, type KeyboardEvent } from "react";

type Props = {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  name?: string;
  className?: string;
  "aria-label"?: string;
};

export function CodeInput({
  length = 4,
  value,
  onChange,
  disabled,
  name,
  className,
  "aria-label": ariaLabel = "Verification code",
}: Props) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const chars = Array.from({ length }, (_, i) => value[i] ?? "");

  function setChar(index: number, char: string) {
    const next = chars.slice();
    next[index] = char;
    onChange(next.join("").slice(0, length));
  }

  function handleChange(index: number, raw: string) {
    const digit = raw.replace(/\D/g, "").slice(-1);
    if (!digit) {
      setChar(index, "");
      return;
    }
    setChar(index, digit);
    refs.current[index + 1]?.focus();
  }

  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !chars[index] && index > 0) {
      setChar(index - 1, "");
      refs.current[index - 1]?.focus();
    }
    if (event.key === "ArrowLeft") refs.current[index - 1]?.focus();
    if (event.key === "ArrowRight") refs.current[index + 1]?.focus();
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const digits = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!digits) return;
    onChange(digits);
    refs.current[Math.min(digits.length, length - 1)]?.focus();
  }

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`flex gap-2${className ? ` ${className}` : ""}`}
    >
      {name && <input type="hidden" name={name} value={value} />}
      {chars.map((char, index) => (
        <input
          key={index}
          ref={(node) => {
            refs.current[index] = node;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={1}
          disabled={disabled}
          aria-label={`Digit ${index + 1} of ${length}`}
          value={char}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          className="size-14 rounded-[12px] border border-border bg-bg text-center text-2xl font-semibold leading-[1.3] tracking-[-0.48px] text-ink outline-none transition-[border-color,box-shadow] duration-150 disabled:cursor-not-allowed disabled:text-grey-200 focus:border-primary focus:shadow-[0_0_0_4px_var(--color-primary-0)] focus-visible:outline-none"
        />
      ))}
    </div>
  );
}
