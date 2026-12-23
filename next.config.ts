import type { NextConfig } from "next";

const api = process.env.API_URL ?? "http://localhost:4000";

const config: NextConfig = {
  poweredByHeader: false,
  // The browser only ever talks to this site. /api calls are passed to the backend,
  // which keeps the staff login cookie on one address and avoids an extra connection.
  rewrites: async () => ({
    beforeFiles: [{ source: "/", destination: "/en" }],
    afterFiles: [{ source: "/api/:path*", destination: `${api}/api/:path*` }],
    fallback: [],
  }),
  headers: async () => [
    { source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    ] },
    { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    { source: "/:file(icons.svg|shopfront.webp|shelf.webp)", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] },
  ],
};
export default config;
