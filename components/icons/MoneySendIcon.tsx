import { base, type IconProps } from "./shared";

export const MoneySendIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="10" cy="13" r="7" />
    <path d="M10 9.5v7M8 15c0 1 .8 1.5 2 1.5s2-.5 2-1.5-1-1.3-2-1.5-2-.5-2-1.5.8-1.5 2-1.5 2 .5 2 1.5" />
    <path d="M17 7l4-2m0 0v3m0-3h-3" />
  </svg>
);
