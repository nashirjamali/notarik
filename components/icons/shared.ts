/**
 * One coherent icon family: 24×24 grid, 1.6 stroke, round caps/joins.
 * Stroke inherits currentColor so icons take the text color of their context.
 */
export type IconProps = React.SVGProps<SVGSVGElement> & { size?: number };

export function base({ size = 20, ...props }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    ...props,
  };
}
