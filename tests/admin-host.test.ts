import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";

const ask = (url: string) => proxy(new NextRequest(url, { headers: { host: new URL(url).host } }));

afterEach(() => vi.unstubAllEnvs());

describe("the admin's own address", () => {
  it("leaves /admin working on every address until ADMIN_HOST is set", () => {
    vi.stubEnv("ADMIN_HOST", "");
    expect(ask("https://example.com/admin").status).toBe(200);
  });

  it("answers 'not found' for the admin and its API on any other address", () => {
    vi.stubEnv("ADMIN_HOST", "admin.example.com");
    for (const path of ["/admin", "/api/admin/login", "/api/admin/enquiries/1"]) expect(ask(`https://example.com${path}`).status).toBe(404);
  });

  it("opens straight on the admin at its address, hidden from search engines", () => {
    vi.stubEnv("ADMIN_HOST", "admin.example.com");
    const root = ask("https://admin.example.com/");
    expect(root.headers.get("x-middleware-rewrite")).toBe("https://admin.example.com/admin");
    expect(root.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(ask("https://admin.example.com/api/admin/session").status).toBe(200);
  });

  it("keeps the website's front page and a developer's computer as they were", () => {
    vi.stubEnv("ADMIN_HOST", "admin.example.com");
    expect(ask("https://example.com/").headers.get("x-middleware-rewrite")).toBeNull();
    expect(ask("http://localhost:3001/admin").status).toBe(200);
  });
});
