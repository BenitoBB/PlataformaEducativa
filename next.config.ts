import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/api/escuelas": ["./data/escuelas/*.json"],
  },
};

export default nextConfig;
