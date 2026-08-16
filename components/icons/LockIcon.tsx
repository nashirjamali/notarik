import { base, type IconProps } from "./shared";

export const LockIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M17 11H7C5.9 11 5 11.9 5 13V19C5 20.1 5.9 21 7 21H17C18.1 21 19 20.1 19 19V13C19 11.9 18.1 11 17 11Z" />
    <circle cx="12" cy="16" r="1" />
    <path d="M8 11V7C8 5.9 8.4 4.9 9.2 4.2C9.9 3.4 10.9 3 12 3C13.1 3 14.1 3.4 14.8 4.2C15.6 4.9 16 5.9 16 7V11" />
  </svg>
);
