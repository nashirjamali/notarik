import { base, type IconProps } from "./shared";

export const TimerIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="13.3" r="8.8" />
    <path d="M12 8v5" />
    <path d="M9 2h6" />
  </svg>
);
