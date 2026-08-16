import { base, type IconProps } from "./shared";

export const CopyIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M18 8H10C8.9 8 8 8.9 8 10V18C8 19.1 8.9 20 10 20H18C19.1 20 20 19.1 20 18V10C20 8.9 19.1 8 18 8Z" />
    <path d="M16 8V6C16 5.5 15.8 5 15.4 4.6C15 4.2 14.5 4 14 4H6C5.5 4 5 4.2 4.6 4.6C4.2 5 4 5.5 4 6V14C4 14.5 4.2 15 4.6 15.4C5 15.8 5.5 16 6 16H8" />
  </svg>
);
