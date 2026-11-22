import { NextResponse } from "next/server";
import { MAX_SECONDS_PER_REPORT, UNKNOWN, countryOf, counterName, isBot } from "@/lib/analytics";
import { getStore } from "@/lib/store";

/**
 * The page tells the server about a view and the seconds spent (see components/VisitBeacon). Only a country code, the day and three
 * running totals are kept: no IP address, no cookie, no page address, nothing about the person. Bots are ignored, and every answer
 * is 204 so a visitor never sees an error from this.
 */
export async function POST(request: Request) {
  const done = new NextResponse(null, { status: 204 });
  if (isBot(request.headers.get("user-agent"))) return done;
  let body: { view?: unknown; visit?: unknown; seconds?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    return done;
  }
  const store = getStore();
  if (!store) return done;

  const country = countryOf(request.headers) || UNKNOWN;
  const today = new Date().toISOString().slice(0, 10);
  const jobs: Promise<void>[] = [];
  if (body.view === true) jobs.push(store.incr(counterName(today, country, "views")));
  if (body.visit === true) jobs.push(store.incr(counterName(today, country, "visits")));
  const seconds = typeof body.seconds === "number" && Number.isFinite(body.seconds) ? Math.min(Math.max(Math.round(body.seconds), 0), MAX_SECONDS_PER_REPORT) : 0;
  if (seconds > 0) jobs.push(store.incr(counterName(today, country, "seconds"), seconds));
  await Promise.allSettled(jobs);
  return done;
}
