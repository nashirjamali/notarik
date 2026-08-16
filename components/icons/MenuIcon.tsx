import { base, type IconProps } from "./shared";

export const MenuIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 6H20" />
    <path d="M4 12H20" />
    <path d="M4 18H20" />
  </svg>
);
