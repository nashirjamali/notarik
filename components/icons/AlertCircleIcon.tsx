import { base, type IconProps } from "./shared";

export const AlertCircleIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8V12" />
    <path d="M12 16H12" />
  </svg>
);
