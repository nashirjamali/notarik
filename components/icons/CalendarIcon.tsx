import { base, type IconProps } from "./shared";

export const CalendarIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M18 5H6C4.9 5 4 5.9 4 7V19C4 20.1 4.9 21 6 21H18C19.1 21 20 20.1 20 19V7C20 5.9 19.1 5 18 5Z" />
    <path d="M16 3V7" />
    <path d="M8 3V7" />
    <path d="M4 11H20" />
    <path d="M11 15H12" />
    <path d="M12 15V18" />
  </svg>
);
