/**
 * Visitor counts by country, kept without cookies and without storing any IP address. The hosting platform tells the server which
 * country a request came from (a two-letter code in the x-vercel-ip-country or cf-ipcountry header); only that code is used. For
 * each day and country three numbers are added up: visits (one per browser tab session), page views, and seconds spent on the pages.
 */
export const UNKNOWN = "XX";
export const MAX_SECONDS_PER_REPORT = 1800;
export type Metric = "visits" | "views" | "seconds";

export const counterName = (date: string, country: string, metric: Metric) => `v:${date}:${country}:${metric}`;

/** The visitor's country from the platform's headers, or "XX" when it is not known (for example on a laptop). */
export function countryOf(headers: Headers): string {
  const code = (headers.get("x-vercel-ip-country") || headers.get("cf-ipcountry") || "").toUpperCase();
  return /^[A-Z]{2}$/.test(code) && code !== "XX" && code !== "T1" ? code : UNKNOWN;
}

export const isBot = (userAgent: string | null) => !userAgent || /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|node-fetch/i.test(userAgent);

export function countryName(code: string) {
  if (code === UNKNOWN) return "Unknown";
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

export interface CountryRow {
  country: string;
  name: string;
  visits: number;
  views: number;
  seconds: number;
  /** Average time on the site for one visit, in seconds */
  avgSeconds: number;
}

/** Adds the daily counters of the last `days` days (today included) up by country. Most visits first. */
export function summarise(counters: Record<string, number>, days: number, now = new Date()) {
  const first = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - (days - 1))).toISOString().slice(0, 10);
  const by = new Map<string, { visits: number; views: number; seconds: number }>();
  for (const [name, value] of Object.entries(counters)) {
    const m = /^v:(\d{4}-\d{2}-\d{2}):([A-Z]{2}):(visits|views|seconds)$/.exec(name);
    if (!m || m[1] < first) continue;
    const row = by.get(m[2]) ?? { visits: 0, views: 0, seconds: 0 };
    row[m[3] as Metric] += value;
    by.set(m[2], row);
  }
  const rows: CountryRow[] = [...by.entries()]
    .map(([country, r]) => ({ country, name: countryName(country), ...r, avgSeconds: r.visits ? Math.round(r.seconds / r.visits) : 0 }))
    .sort((a, b) => b.visits - a.visits || b.seconds - a.seconds || a.name.localeCompare(b.name));
  const total = rows.reduce((t, r) => ({ visits: t.visits + r.visits, views: t.views + r.views, seconds: t.seconds + r.seconds }), { visits: 0, views: 0, seconds: 0 });
  return { days, total, rows };
}

/** "3 h 20 min", "4 min 10 s", "35 s" */
export function formatDuration(seconds: number) {
  const s = Math.round(seconds);
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ${s % 60} s`;
  return `${Math.floor(m / 60)} h ${m % 60} min`;
}
