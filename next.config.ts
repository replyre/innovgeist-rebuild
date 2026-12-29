import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

const oldUrls: { from: string; to: string }[] = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "redirects.json"), "utf8"));

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/api/lead": ["./data/**/*.json"],
    "/admin/**": ["./data/**/*.json"],
  },
  async redirects() {
    return oldUrls.map((r) => ({ source: r.from, destination: r.to, permanent: true }));
  },
  async headers() {
    return [
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      },
    ];
  },
};

export default nextConfig;
