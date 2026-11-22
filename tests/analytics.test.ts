// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { POST as visit } from "@/app/api/visit/route";
import { GET as report } from "@/app/api/admin/analytics/route";
import { COOKIE, createSession } from "@/lib/adminAuth";
import { countryName, countryOf, counterName, formatDuration, isBot, summarise } from "@/lib/analytics";
import { _fileStoreForTests, _redisStoreForTests, getStore } from "@/lib/store";

const BROWSER = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36";
const today = () => new Date().toISOString().slice(0, 10);
const hit = (body: unknown, headers: Record<string, string> = {}) =>
  visit(new Request("http://localhost/api/visit", { method: "POST", headers: { "Content-Type": "application/json", "user-agent": BROWSER, ...headers }, body: JSON.stringify(body) }));

beforeEach(() => {
  vi.stubEnv("FEN1_DATA_FILE", join(mkdtempSync(join(tmpdir(), "fen1-an-")), "data.json"));
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
  vi.stubEnv("KV_REST_API_URL", "");
  vi.stubEnv("ADMIN_PASSWORD", "correct horse battery staple");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("the country of a visit", () => {
  it("is the two-letter code the hosting platform sends, and Unknown when there is none or it is not a country", () => {
    expect(countryOf(new Headers({ "x-vercel-ip-country": "de" }))).toBe("DE");
    expect(countryOf(new Headers({ "cf-ipcountry": "IN" }))).toBe("IN");
    expect(countryOf(new Headers())).toBe("XX");
    expect(countryOf(new Headers({ "x-vercel-ip-country": "T1" }))).toBe("XX");
    expect(countryOf(new Headers({ "x-vercel-ip-country": "<script>" }))).toBe("XX");
  });

  it("is written as a country name", () => {
    expect(countryName("DE")).toBe("Germany");
    expect(countryName("XX")).toBe("Unknown");
  });

  it("recognises bots and tools, and ignores them", () => {
    expect(isBot("Googlebot/2.1")).toBe(true);
    expect(isBot("curl/8.0")).toBe(true);
    expect(isBot(null)).toBe(true);
    expect(isBot(BROWSER)).toBe(false);
  });
});

describe("the summary by country", () => {
  const counters = {
    [counterName("2026-11-20", "DE", "visits")]: 4,
    [counterName("2026-11-20", "DE", "views")]: 9,
    [counterName("2026-11-20", "DE", "seconds")]: 800,
    [counterName("2026-11-21", "IN", "visits")]: 10,
    [counterName("2026-11-21", "IN", "views")]: 14,
    [counterName("2026-11-21", "IN", "seconds")]: 600,
    [counterName("2026-09-01", "FR", "visits")]: 50, // too old for a 30 day report
    "something:else": 99,
  };
  const now = new Date(Date.UTC(2026, 10, 22, 12));

  it("ranks countries by visits and works out the average time of a visit", () => {
    const s = summarise(counters, 30, now);
    expect(s.rows.map((r) => r.country)).toEqual(["IN", "DE"]);
    expect(s.rows[0]).toMatchObject({ name: "India", visits: 10, views: 14, seconds: 600, avgSeconds: 60 });
    expect(s.rows[1]).toMatchObject({ name: "Germany", avgSeconds: 200 });
    expect(s.total).toEqual({ visits: 14, views: 23, seconds: 1400 });
  });

  it("looks back only as far as the period asked for, and keeps the older days for a longer period", () => {
    expect(summarise(counters, 1, now).rows.map((r) => r.country)).toEqual([]);
    expect(summarise(counters, 7, now).rows).toHaveLength(2);
    expect(summarise(counters, 90, now).rows.map((r) => r.country)).toContain("FR");
  });

  it("writes a time in words", () => {
    expect(formatDuration(35)).toBe("35 s");
    expect(formatDuration(250)).toBe("4 min 10 s");
    expect(formatDuration(12000)).toBe("3 h 20 min");
  });
});

describe("/api/visit", () => {
  it("counts a visit, its page view and the seconds against the country, and keeps nothing else", async () => {
    expect((await hit({ view: true, visit: true }, { "x-vercel-ip-country": "DE", "x-forwarded-for": "203.0.113.9" })).status).toBe(204);
    expect((await hit({ seconds: 42 }, { "x-vercel-ip-country": "DE" })).status).toBe(204);
    const counters = await getStore()!.counters();
    expect(counters).toEqual({
      [counterName(today(), "DE", "views")]: 1,
      [counterName(today(), "DE", "visits")]: 1,
      [counterName(today(), "DE", "seconds")]: 42,
    });
    expect(JSON.stringify(counters)).not.toContain("203.0.113.9");
  });

  it("files visits it cannot place under Unknown, and ignores bots", async () => {
    await hit({ view: true, visit: true });
    await hit({ view: true, visit: true }, { "user-agent": "Googlebot/2.1", "x-vercel-ip-country": "US" });
    const counters = await getStore()!.counters();
    expect(Object.keys(counters).every((k) => k.includes(":XX:"))).toBe(true);
    expect(counters[counterName(today(), "XX", "visits")]).toBe(1);
  });

  it("caps the seconds in one report, ignores nonsense, and always answers 204", async () => {
    await hit({ seconds: 99999 }, { "x-vercel-ip-country": "IN" });
    await hit({ seconds: -5, view: "yes" }, { "x-vercel-ip-country": "IN" });
    expect((await visit(new Request("http://localhost/api/visit", { method: "POST", headers: { "user-agent": BROWSER }, body: "not json" }))).status).toBe(204);
    const counters = await getStore()!.counters();
    expect(counters[counterName(today(), "IN", "seconds")]).toBe(1800);
    expect(Object.keys(counters)).toHaveLength(1);
  });

  it("does not fail the visitor when there is nowhere to save to", async () => {
    vi.stubEnv("FEN1_DATA_FILE", "");
    vi.stubEnv("VERCEL", "1");
    expect((await hit({ view: true, visit: true })).status).toBe(204);
  });
});

describe("/api/admin/analytics", () => {
  const ask = (cookie?: string, days = "") => report(new Request(`http://localhost/api/admin/analytics${days}`, { headers: cookie ? { cookie } : {} }));

  it("is for the signed-in admin only", async () => {
    expect((await ask()).status).toBe(401);
  });

  it("gives the admin the summary by country for the period asked for", async () => {
    await hit({ view: true, visit: true }, { "x-vercel-ip-country": "DE" });
    await hit({ seconds: 90 }, { "x-vercel-ip-country": "DE" });
    const token = await createSession();
    const res = await ask(`${COOKIE}=${token}`, "?days=7");
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.days).toBe(7);
    expect(body.rows[0]).toMatchObject({ country: "DE", name: "Germany", visits: 1, views: 1, seconds: 90, avgSeconds: 90 });
    expect((await (await ask(`${COOKIE}=${token}`, "?days=5")).json()).days).toBe(30); // an unknown period falls back to 30
  });
});

describe("running totals in the store", () => {
  it("add up in the file store, including many at once", async () => {
    const store = _fileStoreForTests(join(mkdtempSync(join(tmpdir(), "fen1-cnt-")), "s.json"));
    await Promise.all(Array.from({ length: 25 }, () => store.incr("a", 2)));
    await store.incr("b");
    expect(await store.counters()).toEqual({ a: 50, b: 1 });
  });

  it("use one hash and HINCRBY on Upstash Redis", async () => {
    const calls: unknown[][] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_u: string, init: RequestInit) => {
        const cmd = JSON.parse(String(init.body)) as unknown[];
        calls.push(cmd);
        return new Response(JSON.stringify({ result: cmd[0] === "HGETALL" ? ["v:2026-11-21:DE:visits", "3"] : 1 }), { status: 200 });
      })
    );
    const store = _redisStoreForTests("https://example.upstash.io", "TOKEN");
    await store.incr("v:2026-11-21:DE:visits", 3);
    expect(calls[0]).toEqual(["HINCRBY", "fen1:counters", "v:2026-11-21:DE:visits", 3]);
    expect(await store.counters()).toEqual({ "v:2026-11-21:DE:visits": 3 });
  });
});
