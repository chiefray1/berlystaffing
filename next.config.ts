import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "beryl-home-and-careers.lovable.app",
        pathname: "/assets/**",
      },
    ],
  },
};

export default nextConfig;
