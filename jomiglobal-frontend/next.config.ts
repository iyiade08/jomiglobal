import type { NextConfig } from "next";

const djangoApiUrl = process.env.DJANGO_API_URL?.replace(/\/+$/, "");

if (!djangoApiUrl) {
  throw new Error(
    "Set DJANGO_API_URL in your frontend .env.local or .env file.",
  );
}

const nextConfig: NextConfig = {
  skipTrailingSlashRedirect: true,

  async rewrites() {
    return [
      {
        source: "/api/:path*/",
        destination: `${djangoApiUrl}/api/:path*/`,
      },
    ];
  },

  experimental: {
    agentFeedback: true,
  },

  cacheComponents: true,
  partialPrefetching: true,

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
