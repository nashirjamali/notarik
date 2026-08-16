import { base, type IconProps } from "./shared";

export const FilterIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M10.3 16.6H4" />
    <path d="M13.1 6.9H19.4" />
    <circle cx="6.4" cy="6.8" r="2.4" />
    <circle cx="17.6" cy="16.6" r="2.4" />
  </svg>
);
