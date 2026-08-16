import { base, type IconProps } from "./shared";

export const ReceiptIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M5 3.5h14v17l-2.3-1.4-2.4 1.4-2.3-1.4-2.3 1.4-2.4-1.4L5 20.5z" />
    <path d="M8.5 8h7" />
    <path d="M8.5 11.5h7" />
    <path d="M8.5 15h4" />
  </svg>
);
