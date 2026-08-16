import { base, type IconProps } from "./shared";

export const TrashIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 6.5h16" />
    <path d="M9 6.5V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v1.5" />
    <path d="M6.5 6.5 7.3 19a1.5 1.5 0 0 0 1.5 1.4h6.4a1.5 1.5 0 0 0 1.5-1.4l.8-12.5" />
    <path d="M10 10.5v6M14 10.5v6" />
  </svg>
);
