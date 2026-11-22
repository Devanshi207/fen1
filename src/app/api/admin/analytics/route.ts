import { admit, json } from "@/lib/adminApi";
import { summarise } from "@/lib/analytics";

/** Visits, page views and time on the site by country, for the last 7, 30 or 90 days. */
export async function GET(request: Request) {
  const gate = await admit(request);
  if ("response" in gate) return gate.response;
  const asked = Number(new URL(request.url).searchParams.get("days"));
  const days = [7, 30, 90].includes(asked) ? asked : 30;
  return json(summarise(await gate.store.counters(), days));
}
