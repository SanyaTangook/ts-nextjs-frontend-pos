import type { NextConfig } from "next";

const nextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "https://pos-bk-eccaa8.9sanya.dpdns.org/api/:path*",
      },
    ];
  },
  output: "standalone",
};

export default nextConfig;