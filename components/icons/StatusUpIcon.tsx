import { base, type IconProps } from "./shared";

export const StatusUpIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <path d="m7 15 3-3 2 2 5-5" />
    <path d="M14 9h3v3" />
  </svg>
);
