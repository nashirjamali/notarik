import { base, type IconProps } from "./shared";

export const CardIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M6.4 3.5H17.6C21.1 3.5 22 4.4 22 7.9V16.1C22 19.6 21.1 20.5 17.6 20.5H6.4C2.9 20.5 2 19.6 2 16.1V7.9C2 4.4 2.9 3.5 6.4 3.5Z" />
    <path d="M2 8.5H22" />
    <path d="M6 16.5h2M10.5 16.5h4" />
  </svg>
);
