import { base, type IconProps } from "./shared";

export const MailIcon = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M19 5H5C3.9 5 3 5.9 3 7V17C3 18.1 3.9 19 5 19H19C20.1 19 21 18.1 21 17V7C21 5.9 20.1 5 19 5Z" />
    <path d="M3 7L12 13L21 7" />
  </svg>
);
