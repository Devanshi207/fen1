/**
 * The address the site is served from, used for the canonical links, the social preview tags, the sitemap and the structured data.
 * Set NEXT_PUBLIC_SITE_URL where the site runs (on Vercel: Settings > Environment Variables), for example https://www.example.com,
 * and redeploy. Without it, Vercel's own production address is used, and on your own computer http://localhost:3001.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3001")
).replace(/\/$/, "");

/** The pages that belong in the sitemap, with how often they change. Forms and the admin area are left out on purpose. */
export const SITE_PAGES = [
  { path: "/", priority: 1, changeFrequency: "monthly" as const },
  { path: "/solutions", priority: 0.9, changeFrequency: "monthly" as const },
  { path: "/about", priority: 0.7, changeFrequency: "monthly" as const },
  { path: "/training", priority: 0.6, changeFrequency: "monthly" as const },
  { path: "/careers", priority: 0.5, changeFrequency: "weekly" as const },
  { path: "/contact", priority: 0.8, changeFrequency: "yearly" as const },
  { path: "/book", priority: 0.8, changeFrequency: "yearly" as const },
];
