import type { NextConfig } from "next";

const HTTP_SERVER = (process.env.NEXT_PUBLIC_HTTP_SERVER ?? "").replace(/\/$/, "");

const nextConfig: NextConfig = {
  // The Kambaz app calls /api/... on its own address and Next forwards those
  // requests to the Node server. The browser then only talks to this site, so
  // the session cookie is first-party and browsers that block third-party
  // cookies (Safari, private windows) keep you signed in.
  // Routes that exist in this app (like /api/lab5) are served first.
  async rewrites() {
    if (!HTTP_SERVER) return [];
    return [{ source: "/api/:path*", destination: `${HTTP_SERVER}/api/:path*` }];
  },
};

export default nextConfig;
