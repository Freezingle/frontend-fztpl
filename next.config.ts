import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  src: "src/pages",
  partialPrefetching: true,
};

export default nextConfig;
