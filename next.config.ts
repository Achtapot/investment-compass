import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  // Next.js 15: route handlers are uncached by default — our API route
  // implements its own in-memory cache, so no extra config needed here.
};

export default nextConfig;
