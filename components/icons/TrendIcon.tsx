import { base, type IconProps } from "./shared";

export const TrendIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M3 17 9.5 10.5l3.5 3.5L21 6" />
    <path d="M21 11V6h-5" />
  </svg>
);
