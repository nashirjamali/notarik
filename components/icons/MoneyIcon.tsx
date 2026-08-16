import { base, type IconProps } from "./shared";

export const MoneyIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M17 20.5H7C4 20.5 2 19 2 15.5V8.5C2 5 4 3.5 7 3.5H17C20 3.5 22 5 22 8.5V15.5C22 19 20 20.5 17 20.5Z" />
    <circle cx="12" cy="12" r="3" />
    <path d="M5.5 9.5v5M18.5 9.5v5" />
  </svg>
);
