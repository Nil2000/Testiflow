import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  transpilePackages: ["@repo/db"],
  reactStrictMode: false,
  async rewrites() {
    // Keeps "/" static for visitors and crawlers, which have no session cookie.
    const sessionCookies = [
      "authjs.session-token",
      "__Secure-authjs.session-token",
    ].flatMap((name) => [name, `${name}.0`]);

    return {
      beforeFiles: sessionCookies.map((key) => ({
        source: "/",
        has: [{ type: "cookie" as const, key }],
        destination: "/signed-in-home",
      })),
      afterFiles: [],
      fallback: [],
    };
  },
  images: {
    dangerouslyAllowLocalIP: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "media.istockphoto.com",
      },
      {
        protocol: "https",
        hostname: "media4.giphy.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "http",
        hostname: "localhost",
      },
      {
        protocol: "https",
        hostname: "pbs.twimg.com",
      },
      {
        protocol: "https",
        hostname: "storage.testiflow.nilabhra.info",
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "1gb",
    },
  },
};

export default nextConfig;
