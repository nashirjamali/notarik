import { base, type IconProps } from "./shared";

export const EyeIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="2" />
    <path d="M22 12C19.3 16.7 16 19 12 19C8 19 4.7 16.7 2 12C4.7 7.3 8 5 12 5C16 5 19.3 7.3 22 12Z" />
  </svg>
);
