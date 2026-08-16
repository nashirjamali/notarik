export function AppleIcon({ size = 22 }: { size?: number }) {
  const width = Math.round((20 / 22) * size);
  return (
    <span className="relative inline-block shrink-0 overflow-clip" style={{ width, height: size }}>
      <img alt="" src="/ui/apple.svg" width={20} height={22} className="size-full" />
    </span>
  );
}
