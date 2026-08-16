export function GoogleIcon({ size = 22 }: { size?: number }) {
  return (
    <span className="relative inline-block shrink-0 overflow-clip" style={{ width: size, height: size }}>
      <span className="absolute inset-[42.03%_6.25%_16.85%_50.9%]">
        <img alt="" src="/ui/google/g-1.svg" width="100%" height="100%" className="size-full" />
      </span>
      <span className="absolute inset-[58.65%_19.54%_6.25%_11.01%]">
        <img alt="" src="/ui/google/g-2.svg" width="100%" height="100%" className="size-full" />
      </span>
      <span className="absolute inset-[30.15%_74.5%_30.36%_6.25%]">
        <img alt="" src="/ui/google/g-3.svg" width="100%" height="100%" className="size-full" />
      </span>
      <span className="absolute inset-[6.25%_19.24%_58.65%_11.01%]">
        <img alt="" src="/ui/google/g-4.svg" width="100%" height="100%" className="size-full" />
      </span>
    </span>
  );
}
