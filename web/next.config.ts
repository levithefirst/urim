import type { NextConfig } from "next";

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Put <title>/OG tags in the initial <head> for every client, so link
  // previews and audits always see them (Next streams them otherwise).
  // The share-card route reads the logo from disk; make sure it ships to the function.
  outputFileTracingIncludes: { "/d/[id]/opengraph-image": ["./public/brand/logo.png"] },
  htmlLimitedBots: /.*/,
  // serverExternalPackages removed: external CJS require of ESM @noble/hashes 2.x fails on Vercel runtime
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};
export default config;
