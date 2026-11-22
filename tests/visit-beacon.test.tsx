import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import VisitBeacon from "@/components/VisitBeacon";
import Footer from "@/components/Footer";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const sent: Record<string, unknown>[] = [];

beforeEach(() => {
  sent.length = 0;
  sessionStorage.clear();
  Object.defineProperty(navigator, "sendBeacon", {
    configurable: true,
    value: vi.fn(async (_url: string, blob: Blob) => {
      sent.push(JSON.parse(await blob.text()));
      return true;
    }),
  });
});
afterEach(() => {
  Object.defineProperty(navigator, "doNotTrack", { configurable: true, value: null });
  vi.restoreAllMocks();
});

const flush = () => new Promise((r) => setTimeout(r, 10));

describe("the visit counter on the page", () => {
  it("reports one page view and one visit when the page opens, and only a view on the next page of the same visit", async () => {
    render(<VisitBeacon />);
    await flush();
    expect(sent[0]).toEqual({ view: true, visit: true });
    render(<VisitBeacon />); // a second page in the same browser tab
    await flush();
    expect(sent[1]).toEqual({ view: true, visit: false });
  });

  it("keeps nothing on the device but the one session flag, and no cookie", async () => {
    render(<VisitBeacon />);
    await flush();
    expect(document.cookie).toBe("");
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(1);
  });

  it("reports the seconds the page was open when it is closed", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    render(<VisitBeacon />);
    vi.setSystemTime(Date.now() + 12000);
    window.dispatchEvent(new Event("pagehide"));
    vi.useRealTimers();
    await flush();
    const timed = sent.find((m) => typeof m.seconds === "number");
    expect(timed?.seconds).toBeGreaterThanOrEqual(11);
  });

  it("counts nothing for a browser that sends Do Not Track", async () => {
    Object.defineProperty(navigator, "doNotTrack", { configurable: true, value: "1" });
    render(<VisitBeacon />);
    window.dispatchEvent(new Event("pagehide"));
    await flush();
    expect(sent).toEqual([]);
  });
});

describe("the Privacy policy", () => {
  it("says what is counted, that no IP address is kept, and that Do Not Track is respected", async () => {
    render(<Footer />);
    await userEvent.setup().click(screen.getByRole("button", { name: "Privacy policy" }));
    const dialog = screen.getByRole("dialog", { name: "Privacy policy" });
    expect(dialog).toHaveTextContent(/by country and day/);
    expect(dialog).toHaveTextContent(/No IP address/);
    expect(dialog).toHaveTextContent(/Do Not Track/);
    expect(dialog).not.toHaveTextContent(/does not run advertising trackers\.\s*$/);
  });
});

describe("the BAU video keeps playing", () => {
  it("carries on by itself if a tap or click pauses it while the page is in front", async () => {
    const { default: BauBanner } = await import("@/components/BauBanner");
    const play = vi.fn(() => Promise.resolve());
    Object.defineProperty(HTMLMediaElement.prototype, "play", { configurable: true, value: play });
    const { container } = render(<BauBanner />);
    const video = container.querySelector("video")!;
    const before = play.mock.calls.length;
    video.dispatchEvent(new Event("pause"));
    expect(play.mock.calls.length).toBeGreaterThan(before);
  });
});
