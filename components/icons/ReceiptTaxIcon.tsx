import { base, type IconProps } from "./shared";

export const ReceiptTaxIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M5 3.5h14v17l-2.3-1.4-2.4 1.4-2.3-1.4-2.3 1.4-2.4-1.4L5 20.5z" />
    <path d="m8.5 15.5 3-7" />
    <circle cx="9" cy="9" r="1" />
    <circle cx="14" cy="14" r="1" />
  </svg>
);
