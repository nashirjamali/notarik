import { base, type IconProps } from "./shared";

export const MessageIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 20V7C4 6.2 4.3 5.4 4.9 4.9C5.4 4.3 6.2 4 7 4H17C17.8 4 18.6 4.3 19.1 4.9C19.7 5.4 20 6.2 20 7V13C20 13.8 19.7 14.6 19.1 15.1C18.6 15.7 17.8 16 17 16H8L4 20Z" />
    <path d="M8 8H16" />
    <path d="M8 12H14" />
  </svg>
);
