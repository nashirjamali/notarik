import { base, type IconProps } from "./shared";

export const BarChartIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3" y="10" width="4" height="10" rx="1.5" />
    <rect x="10" y="6" width="4" height="14" rx="1.5" />
    <rect x="17" y="13" width="4" height="7" rx="1.5" />
  </svg>
);
