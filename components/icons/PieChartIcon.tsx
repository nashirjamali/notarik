import { base, type IconProps } from "./shared";

export const PieChartIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 3v9h9" />
  </svg>
);
