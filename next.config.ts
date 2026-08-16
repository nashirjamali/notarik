import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  env: {
    NEXT_PUBLIC_MOCK_DATA: process.env.MOCK_DATA ?? "false",
  },
};

export default nextConfig;
