/**
 * The address the site is served from, used for the canonical links, the social preview tags, the sitemap and the structured data.
 * The built site is at https://fen1.in; set NEXT_PUBLIC_SITE_URL when building to use another address. On your own computer
 * (npm run dev) it is http://localhost:3001.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || (process.env.NODE_ENV === "production" ? "https://fen1.in" : "http://localhost:3001")).replace(/\/$/, "");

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
