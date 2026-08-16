import { base, type IconProps } from "./shared";

export const ClipboardIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M7.5 4.5h-1A2 2 0 0 0 4.5 6.5v13a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-13a2 2 0 0 0-2-2h-1" />
    <rect x="8.5" y="3" width="7" height="3" rx="1" />
  </svg>
);
