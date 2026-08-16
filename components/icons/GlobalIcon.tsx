import { base, type IconProps } from "./shared";

export const GlobalIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="10" />
    <path d="M8 3h1C7.1 8.8 7.1 15.2 9 21H8" />
    <path d="M15 3c1.9 5.8 1.9 12.2 0 18" />
    <path d="M3 16v-1c5.8 2 12.2 2 18 0v1" />
    <path d="M3 9c5.8-2 12.2-2 18 0" />
  </svg>
);
