import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import nextConfig from "../next.config";
import BauCountdown from "@/components/BauCountdown";
import Footer from "@/components/Footer";
import ImageGuard from "@/components/ImageGuard";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("BAU 2027 countdown", () => {
  const at = (iso: string) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(iso));
    return render(<BauCountdown />);
  };

  it("counts days, hours, minutes and seconds to 9:00 on 11 January on the visitor's clock, and ticks", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2027, 0, 9, 8, 59, 30));
    render(<BauCountdown />);
    const timer = screen.getByRole("timer");
    expect(timer.textContent).toBe("2Days00Hours00Minutes30Seconds");
    act(() => void vi.advanceTimersByTime(1000));
    expect(timer.textContent).toBe("2Days00Hours00Minutes29Seconds");
  });

  it("says the fair is on once it has opened in Munich, and is gone after the last day", () => {
    at("2027-01-12T10:00:00+01:00");
    expect(screen.getByText("BAU 2027 is on now. Meet us at Hall B4, Stand 527.")).toBeInTheDocument();
    cleanup();
    const { container } = at("2027-01-16T00:00:01+01:00");
    expect(container).toBeEmptyDOMElement();
  });
});

describe("social links", () => {
  it("links LinkedIn, Instagram, X and Facebook from the footer, each in a new tab", () => {
    render(<Footer />);
    const expected = {
      LinkedIn: "https://www.linkedin.com/company/kyozon-in/",
      Instagram: "https://www.instagram.com/kyozon_in",
      "X (formerly Twitter)": "https://x.com/kyozon_in",
      Facebook: "https://www.facebook.com/share/1HbFJMrScE/",
    };
    for (const [name, url] of Object.entries(expected)) {
      const link = screen.getByRole("link", { name });
      expect(link).toHaveAttribute("href", url);
      expect(link).toHaveAttribute("target", "_blank");
    }
  });
});

describe("pictures", () => {
  it("gets no right-click menu and cannot be dragged, while words still can", () => {
    render(
      <>
        <ImageGuard />
        <figure data-testid="holder">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/x.png" alt="picture" />
        </figure>
        <p>words</p>
      </>
    );
    // fireEvent answers false when the default action was prevented
    expect(fireEvent.contextMenu(screen.getByAltText("picture"))).toBe(false);
    expect(fireEvent.contextMenu(screen.getByTestId("holder"))).toBe(false);
    expect(fireEvent.dragStart(screen.getByAltText("picture"))).toBe(false);
    expect(fireEvent.contextMenu(screen.getByText("words"))).toBe(true);
    expect(readFileSync(join("src", "app", "globals.css"), "utf8")).toMatch(/img, picture, video[^{]*\{ pointer-events: none; -webkit-user-drag: none;/);
  });

  it("sends a picture's address opened on its own to Home", async () => {
    const redirects = await nextConfig.redirects!();
    const guards = redirects.filter((r) => r.has?.some((h) => h.type === "header" && h.key === "sec-fetch-dest"));
    expect(guards.map((r) => r.destination)).toEqual(["/"]);
    expect(guards[0].source).toContain("\\.(?:png|jpg|jpeg|webp|avif|gif|svg)");
  });
});

describe("resized pictures", () => {
  it("also go to Home when opened on their own", async () => {
    const { NextRequest } = await import("next/server");
    const { proxy } = await import("@/proxy");
    const ask = (dest: string) => proxy(new NextRequest("http://localhost:3000/_next/image?url=%2Fa.webp&w=640&q=90", { headers: { "sec-fetch-dest": dest } }));
    expect(ask("document").headers.get("location")).toBe("http://localhost:3000/");
    expect(ask("image").headers.get("location")).toBeNull();
  });
});
