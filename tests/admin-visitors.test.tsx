import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminApp from "@/components/admin/AdminApp";

afterEach(() => vi.unstubAllGlobals());

const summary = (days: number) => ({
  days,
  total: { visits: 14, views: 23, seconds: 1400 },
  rows: [
    { country: "IN", name: "India", visits: 10, views: 14, seconds: 600, avgSeconds: 60 },
    { country: "DE", name: "Germany", visits: 4, views: 9, seconds: 800, avgSeconds: 200 },
    { country: "XX", name: "Unknown", visits: 0, views: 2, seconds: 0, avgSeconds: 0 },
  ],
});

function setup() {
  const fetchMock = vi.fn(async (url: string) => {
    const json = (data: unknown) => ({ ok: true, status: 200, json: async () => data });
    if (url === "/api/admin/session") return json({ configured: true, loggedIn: true, storage: "redis" });
    if (url.startsWith("/api/admin/analytics")) return json(summary(Number(new URL(url, "http://x").searchParams.get("days"))));
    return json({ enquiries: [], jobs: [] });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("the Visitors tab in the admin", () => {
  it("shows the countries with the most visits, and the countries whose visits last longest", async () => {
    setup();
    const user = userEvent.setup();
    render(<AdminApp />);
    await user.click(await screen.findByRole("tab", { name: "Visitors" }));
    const most = (await screen.findByRole("heading", { name: "Most visits" })).parentElement!;
    const rows = within(most).getAllByRole("listitem");
    expect(rows[0]).toHaveTextContent("India");
    expect(rows[0]).toHaveTextContent("10 visits");
    expect(rows[1]).toHaveTextContent("Germany");
    const longest = screen.getByRole("heading", { name: "Longest time on the site" }).parentElement!;
    const timed = within(longest).getAllByRole("listitem");
    expect(timed[0]).toHaveTextContent("Germany");
    expect(timed[0]).toHaveTextContent("3 min 20 s");
    expect(timed).toHaveLength(2); // a country with no visit has no average to rank
  });

  it("shows the totals and the average time of a visit", async () => {
    setup();
    const user = userEvent.setup();
    render(<AdminApp />);
    await user.click(await screen.findByRole("tab", { name: "Visitors" }));
    const totals = await screen.findByText("Average time per visit");
    expect(totals.nextElementSibling).toHaveTextContent("1 min 40 s");
    expect(screen.getByText("Page views").nextElementSibling).toHaveTextContent("23");
    expect(screen.getByText("Countries").nextElementSibling).toHaveTextContent("2"); // Unknown is not a country
  });

  it("asks again for the period chosen, and says no IP address is kept", async () => {
    const fetchMock = setup();
    const user = userEvent.setup();
    render(<AdminApp />);
    await user.click(await screen.findByRole("tab", { name: "Visitors" }));
    await screen.findByRole("heading", { name: "Most visits" });
    await user.selectOptions(screen.getByLabelText("Period"), "90");
    await vi.waitFor(() => expect(fetchMock.mock.calls.some((c) => String(c[0]).endsWith("days=90"))).toBe(true));
    expect(screen.getByText(/without storing any IP address/)).toBeInTheDocument();
  });
});
