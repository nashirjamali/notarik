import { base, type IconProps } from "./shared";

export const EmptyWalletChangeIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 7a2 2 0 0 1 2-2h10l3 3v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />
    <circle cx="16" cy="13" r="1.5" />
  </svg>
);
