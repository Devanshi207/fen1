import type { NextConfig } from "next";

/** The picture files in public/. The resized ones from next/image (/_next/image) are handled in src/proxy.ts. */
const PICTURES = ["/:path(.*\\.(?:png|jpg|jpeg|webp|avif|gif|svg))"];
/** The browser says this when a picture's address is opened as a page (a new tab, a typed address), not shown inside one. */
const OPENED_AS_PAGE = [{ type: "header" as const, key: "sec-fetch-dest", value: "document" }];

const nextConfig: NextConfig = {
  devIndicators: false,
  // stops `next dev` writing upgrade reminders for AI agents into AGENTS.md
  experimental: { agentUpgrade: false },
  // Lets phones and tablets on the same Wi-Fi load the dev server (http://<pc-ip>:3001). Without this Next.js blocks
  // its own scripts for any host but localhost, so the page renders but no JavaScript runs. Dev only; `next build` ignores it.
  allowedDevOrigins: ["127.0.0.1", "192.168.*.*", "10.*.*.*", "172.*.*.*", "*.local"],
  images: {
    // WebP only. AVIF files are smaller, but making a sharp AVIF of the large section photos takes over a minute on the server, so on
    // a phone (which asks for a bigger size) the picture never arrived. WebP takes a fraction of a second.
    formats: ["image/webp"],
    // the section photos are served at quality 90 so they stay sharp on high-density screens; everything else uses the default
    qualities: [75, 90],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/photo-**" },
    ],
  },
  // so a copy the browser kept from showing a picture is not handed back when its address is opened as a page
  async headers() {
    return PICTURES.map((source) => ({ source, headers: [{ key: "Vary", value: "Sec-Fetch-Dest" }] }));
  },
  async redirects() {
    return [
      // pictures are for the pages: opening one on its own goes to Home (see components/ImageGuard.tsx)
      ...PICTURES.map((source) => ({ source, has: OPENED_AS_PAGE, destination: "/", permanent: false })),
      // Each part of the site is a page of its own; these old addresses go to the matching page
      { source: "/products", destination: "/solutions", permanent: true },
      { source: "/products/:slug", destination: "/solutions", permanent: true },
      { source: "/request-demo", destination: "/contact#demo", permanent: true },
      { source: "/erp", destination: "/solutions", permanent: true },
      { source: "/why-fen1", destination: "/about", permanent: true },
    ];
  },
};

export default nextConfig;
