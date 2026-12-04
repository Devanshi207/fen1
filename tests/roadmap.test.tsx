import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import Workflow, { PHASES, STEP_SVH } from "@/components/Workflow";
import { ROADMAP_STAGES } from "@/data/roadmap";
import { SCREEN_WIDTHS, STAGE_SCREENS } from "@/data/stageScreens";

const css = () => readFileSync(join("src", "app", "motion.css"), "utf8").split(String.fromCharCode(13)).join("");
const rule = (selector: string) => new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} \\{[^}]*\\}`).exec(css())![0];

/** A stand-in IntersectionObserver that lets a test say which marker is crossing the middle of the screen. */
function stubObserver() {
  const callbacks: IntersectionObserverCallback[] = [];
  const watched: Element[] = [];
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(cb: IntersectionObserverCallback) {
        callbacks.push(cb);
      }
      observe(el: Element) {
        watched.push(el);
      }
      unobserve() {}
      disconnect() {}
    }
  );
  return {
    cross: (i: number) => act(() => callbacks[0]([{ isIntersecting: true, target: watched[i] } as unknown as IntersectionObserverEntry], {} as IntersectionObserver)),
    /** the whole block leaves the screen: off the bottom (reader went on to the next section) or off the top */
    leave: (where: "below" | "above") =>
      act(() => callbacks[1]([{ isIntersecting: false, boundingClientRect: { bottom: where === "below" ? -10 : 900 } } as unknown as IntersectionObserverEntry], {} as IntersectionObserver)),
    watched,
  };
}

afterEach(() => vi.unstubAllGlobals());

describe("Workflow (scroll-driven)", () => {
  it("has only the screen to click: no links or tabs, and it is the only button besides the arrows", () => {
    render(<Workflow />);
    expect(document.querySelector("#roadmap a, #roadmap [role='tab'], #roadmap [tabindex]")).toBeNull();
    const buttons = [...document.querySelectorAll("#roadmap button")];
    expect(buttons.filter((b) => b.classList.contains("wf3-shot"))).toHaveLength(1);
    // the other two are the Previous and Next stage arrows
    expect(buttons.filter((b) => !b.classList.contains("wf3-shot")).map((b) => b.getAttribute("aria-label"))).toEqual(["Previous stage", "Next stage"]);
  });

  it("opens only the screen, full screen, when it is clicked: no text about the stage", async () => {
    const io = stubObserver();
    const user = userEvent.setup();
    render(<Workflow />);
    io.cross(1); // Estimation
    const est = ROADMAP_STAGES[1];
    await user.click(screen.getByRole("button", { name: `${est.title} screen: open full screen` }));
    const dlg = screen.getByRole("dialog", { name: `${est.title} screen` });
    expect(dlg).toHaveAttribute("aria-modal", "true");
    expect(dlg.textContent).toBe("");
    expect([...dlg.querySelectorAll("img")].map((el) => el.getAttribute("src"))).toEqual([STAGE_SCREENS["02"].full.src]);
    expect(within(dlg).getAllByRole("button")).toEqual([within(dlg).getByRole("button", { name: "Close" })]);
    expect(within(dlg).getByRole("button", { name: "Close" })).toHaveFocus();
    expect(document.body.style.overflow).toBe("hidden");
    expect(readFileSync(join("src", "app", "sections.css"), "utf8")).toMatch(/\.flow-dlg-img \{[^}]*width: min\(100vw, 128svh\)/);
  });

  it("closes with Close, Escape or a click outside, gives the page its scrolling back and returns focus to the screen", async () => {
    const user = userEvent.setup();
    render(<Workflow />);
    const open = () => user.click(screen.getByRole("button", { name: /screen: open full screen/ }));
    await open();
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.body.style.overflow).not.toBe("hidden");
    expect(screen.getByRole("button", { name: /screen: open full screen/ })).toHaveFocus();
    await open();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    await open();
    await user.click(document.querySelector(".flow-overlay") as HTMLElement);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("on a phone, a fast flick still shows every stage on the way, one after another, and gives each stage more scrolling", () => {
    vi.useFakeTimers();
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("760px"), media: q, addEventListener() {}, removeEventListener() {} }));
    try {
      const io = stubObserver();
      render(<Workflow />);
      const seen: string[] = [];
      const note = () => seen.push(document.querySelector(".wf3-title")!.textContent ?? "");
      note();
      io.cross(4); // one flick crosses five markers at once
      note();
      for (let i = 0; i < 6; i++) {
        act(() => { vi.advanceTimersByTime(140); });
        note();
      }
      expect(seen.filter((t, i) => t !== seen[i - 1])).toEqual([0, 1, 2, 3, 4].map((i) => ROADMAP_STAGES[i].title));
    } finally {
      vi.useRealTimers();
    }
    expect(css()).toMatch(/@media \(max-width: 760px\) \{\s*[^@]*\.wf3-track \{ --step: 4\dsvh !important; \}/);
  });

  // the block as a browser would lay it out: the panel held 70px down, 12 markers of 150px each
  function laidOut() {
    stubObserver();
    const scrollTo = vi.fn();
    window.scrollTo = scrollTo as unknown as typeof window.scrollTo;
    render(<Workflow />);
    const track = document.querySelector(".wf3-track") as HTMLElement;
    (track.firstElementChild as HTMLElement).style.top = "70px";
    Object.defineProperty(document.querySelector(".wf3-markers span")!, "offsetHeight", { value: 150 });
    const at = (into: number) => (track.getBoundingClientRect = () => ({ top: 70 - into, height: 2400, bottom: 2470 - into }) as DOMRect);
    const wheel = (deltaY: number) => fireEvent.wheel(window, { deltaY });
    return { scrollTo, at, wheel };
  }
  const tops = (f: ReturnType<typeof vi.fn>) => f.mock.calls.map((c) => (c[0] as ScrollToOptions).top);

  it("moves one stage for one scroll, however big, and swallows the rest of that scroll", () => {
    vi.useFakeTimers();
    const { scrollTo, at, wheel } = laidOut();
    at(75); // stage 1
    expect(wheel(2000)).toBe(false);
    expect(wheel(900)).toBe(false);
    expect(wheel(300)).toBe(false);
    expect(tops(scrollTo)).toEqual([-75 + 1.5 * 150]);
    // after a pause the next scroll moves on one more
    at(225);
    vi.advanceTimersByTime(600);
    wheel(2000);
    expect(tops(scrollTo)[1]).toBe(-225 + 2.5 * 150);
    vi.useRealTimers();
  });

  it("leaves the page to scroll as usual before the first stage, after the last, and outside the block", () => {
    const { scrollTo, at, wheel } = laidOut();
    at(75);
    expect(wheel(-100)).toBe(true);
    at(11.5 * 150);
    expect(wheel(100)).toBe(true);
    at(-500);
    expect(wheel(100)).toBe(true);
    at(2500);
    expect(wheel(-100)).toBe(true);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it("stops at the first stage when a big scroll runs into the block, and at the last from below", () => {
    vi.useFakeTimers();
    const { scrollTo, at, wheel } = laidOut();
    at(-500);
    wheel(3000);
    expect(tops(scrollTo)).toEqual([500 + 0.5 * 150]);
    vi.advanceTimersByTime(600);
    at(2000);
    wheel(-3000);
    expect(tops(scrollTo)[1]).toBe(-2000 + 11.5 * 150);
    vi.useRealTimers();
  });

  it("moves one stage for one swipe of a finger", () => {
    const { scrollTo, at } = laidOut();
    at(75);
    fireEvent.touchStart(window, { touches: [{ clientY: 600 }] });
    expect(fireEvent.touchMove(window, { touches: [{ clientY: 590 }] })).toBe(false);
    fireEvent.touchMove(window, { touches: [{ clientY: 200 }] });
    fireEvent.touchMove(window, { touches: [{ clientY: 20 }] });
    expect(tops(scrollTo)).toEqual([-75 + 1.5 * 150]);
  });

  it("has Previous and Next arrows that scroll the page to the stage before or after, and are off at the ends", async () => {
    const scrollBy = vi.fn();
    vi.stubGlobal("scrollBy", scrollBy);
    window.scrollBy = scrollBy;
    const io = stubObserver();
    const user = userEvent.setup();
    render(<Workflow />);
    const prev = screen.getByRole("button", { name: "Previous stage" });
    const next = screen.getByRole("button", { name: "Next stage" });
    expect(prev).toBeDisabled();
    expect(next).toBeEnabled();
    await user.click(next);
    expect(scrollBy).toHaveBeenCalledWith(expect.objectContaining({ behavior: "smooth" }));
    io.cross(ROADMAP_STAGES.length - 1);
    expect(next).toBeDisabled();
    expect(prev).toBeEnabled();
  });

  it("is a tall block with one panel held in place while you scroll, about a quarter of a screen per stage", () => {
    render(<Workflow />);
    const track = document.querySelector(".wf3-track") as HTMLElement;
    expect(track.style.getPropertyValue("--n")).toBe(String(ROADMAP_STAGES.length));
    expect(track.style.getPropertyValue("--step")).toBe(`${STEP_SVH}svh`);
    expect(STEP_SVH).toBeGreaterThanOrEqual(18);
    expect(STEP_SVH).toBeLessThanOrEqual(30);
    expect(rule(".wf3-stage")).toMatch(/position: sticky/);
    expect(rule(".wf3-track")).toMatch(/calc\(var\(--n, 12\) \* var\(--step, 24svh\)/);
  });

  it("has one invisible marker per stage, and the panel starts on the first stage", () => {
    render(<Workflow />);
    expect(document.querySelectorAll(".wf3-markers [data-i]")).toHaveLength(ROADMAP_STAGES.length);
    expect(document.querySelector(".wf3-title")).toHaveTextContent(ROADMAP_STAGES[0].title);
    expect(document.querySelector(".wf2-node.is-active")).toHaveTextContent("01");
  });

  it("changes the stage as the page is scrolled: whichever marker crosses the middle of the screen", () => {
    const io = stubObserver();
    render(<Workflow />);
    expect(io.watched.filter((el) => el.hasAttribute("data-i"))).toHaveLength(ROADMAP_STAGES.length);
    io.cross(5);
    expect(document.querySelector(".wf3-title")).toHaveTextContent(ROADMAP_STAGES[5].title);
    expect(document.querySelector(".wf3-copy")).toHaveTextContent(ROADMAP_STAGES[5].desc);
    expect(document.querySelector(".wf3-copy")).not.toHaveTextContent("Worked in");
    expect(document.querySelector(".wf3-copy")).toHaveTextContent(ROADMAP_STAGES[5].record);
    expect(document.querySelector(".wf2-node.is-active")).toHaveTextContent("06");
    expect(document.querySelectorAll(".wf2-node.is-done")).toHaveLength(5);
    expect((document.querySelector(".wf3-track") as HTMLElement).style.getPropertyValue("--p")).toBe(String(5 / 11));
    io.cross(1); // a small scroll back up while still inside the block moves back one stage at a time
    expect(document.querySelector(".wf3-title")).toHaveTextContent(ROADMAP_STAGES[1].title);
    expect(document.querySelectorAll(".wf2-node.is-done")).toHaveLength(1);
  });

  it("walks through every stage going down, in order", () => {
    const io = stubObserver();
    render(<Workflow />);
    ROADMAP_STAGES.forEach((s, i) => {
      io.cross(i);
      expect(document.querySelector(".wf3-title")).toHaveTextContent(s.title);
    });
  });

  it("coming back up from the next section walks through the stages 12 to 1, the same as going down", () => {
    const io = stubObserver();
    render(<Workflow />);
    for (let i = 0; i < ROADMAP_STAGES.length; i++) io.cross(i);
    io.leave("below"); // on to Solutions
    expect(document.querySelector(".wf3-title")).toHaveTextContent(ROADMAP_STAGES[ROADMAP_STAGES.length - 1].title);
    for (let i = ROADMAP_STAGES.length - 1; i >= 0; i--) {
      io.cross(i); // scrolling back up through the block
      expect(document.querySelector(".wf3-title")).toHaveTextContent(ROADMAP_STAGES[i].title);
    }
  });

  it("never changes the height of the block (no shrinking on the way back up)", () => {
    const io = stubObserver();
    render(<Workflow />);
    const track = document.querySelector(".wf3-track") as HTMLElement;
    io.leave("below");
    expect(track.className).toBe("wf3-track");
    expect(css()).not.toContain("is-short");
  });

  it("is on step 1 when the block is left off the top too", () => {
    const io = stubObserver();
    render(<Workflow />);
    io.cross(4);
    io.leave("above");
    expect(document.querySelector(".wf2-node.is-active")).toHaveTextContent("01");
  });

  it("has one line and a bar of 12 segments for phones, which follow the stage", () => {
    const io = stubObserver();
    render(<Workflow />);
    const bar = () => [...document.querySelectorAll(".wf-m-bar span")];
    expect(bar()).toHaveLength(ROADMAP_STAGES.length);
    expect(document.querySelector(".wf-m-phase")).toHaveTextContent("Secure");
    expect(document.querySelector(".wf-m-count")).toHaveTextContent("01 / 12");
    io.cross(6);
    expect(document.querySelector(".wf-m-phase")).toHaveTextContent("Execute");
    expect(document.querySelector(".wf-m-count")).toHaveTextContent("07 / 12");
    expect(bar().filter((s) => s.className === "is-done")).toHaveLength(6);
    expect(bar()[6]).toHaveClass("is-now");
    // on a phone the circles and the phase bars give way to it
    expect(css()).toMatch(/@media \(max-width: 760px\) \{[^@]*\.wf2-phases, \.wf2-rail, \.wf-lede \{ display: none; \}[^@]*\.wf-m \{ display: grid/);
    expect(rule(".wf-m, .wf-tap")).toMatch(/display: none/);
  });


  it("fills each phase bar along with the numbers, and the last number of a phase completes it", () => {
    const io = stubObserver();
    render(<Workflow />);
    const fill = () => [...document.querySelectorAll<HTMLElement>(".wf2-phases span")].map((el) => Number(el.style.getPropertyValue("--f")));
    expect(fill()).toEqual([1 / 3, 0, 0, 0]); // step 1: a third of "Secure"
    io.cross(2); // step 3 completes "Secure"
    expect(fill()).toEqual([1, 0, 0, 0]);
    io.cross(3); // step 4 starts "Define"
    expect(fill()).toEqual([1, 0.5, 0, 0]);
    io.cross(4); // step 5 completes "Define"
    expect(fill()).toEqual([1, 1, 0, 0]);
    io.cross(9); // step 10 completes "Execute"
    expect(fill()).toEqual([1, 1, 1, 0]);
    io.cross(10);
    expect(fill()).toEqual([1, 1, 1, 0.5]);
    io.cross(11); // step 12 completes "Deliver"
    expect(fill()).toEqual([1, 1, 1, 1]);
  });

  it("names the four phases Secure, Define, Execute and Deliver", () => {
    expect(PHASES.map((p) => p.label)).toEqual(["Secure", "Define", "Execute", "Deliver"]);
  });

  it("groups the stages into phases that cover all of them exactly once", () => {
    const covered = PHASES.flatMap((p) => Array.from({ length: p.to - p.from + 1 }, (_, i) => p.from + i));
    expect(covered).toEqual(ROADMAP_STAGES.map((_, i) => i));
  });

  it("gives screen readers the whole workflow as a plain list, and hides the pinned panel's text from them so nothing is read twice (the screens stay reachable)", () => {
    render(<Workflow />);
    const items = screen.getAllByRole("listitem").filter((li) => li.closest(".sr-only"));
    expect(items).toHaveLength(ROADMAP_STAGES.length);
    expect(screen.getByRole("heading", { level: 2, name: "From CRM to Handover - One Connected BMS Workflow" })).toBeInTheDocument();
    ROADMAP_STAGES.forEach((s, i) => expect(items[i]).toHaveTextContent(s.desc));
    for (const sel of [".wf-head", ".wf-m", ".wf2-phases", ".wf2-rail", ".wf3-copy"]) expect(document.querySelector(sel)).toHaveAttribute("aria-hidden", "true");
    expect(document.querySelector(".wf3-stage")).not.toHaveAttribute("aria-hidden");
  });

  it("stays short enough to fit under the header: one column on a phone, and a screen no taller than the window leaves room for", () => {
    expect(css()).toMatch(/@media \(max-width: 899px\) \{[^@]*\.wf3-panel \{ grid-template-columns: minmax\(0, 1fr\)/);
    expect(rule(".wf3-shot")).toMatch(/max-width: max\(20rem, calc\(\(100svh - 20rem\) \* 1\.6\)\)/);
    expect(css()).toMatch(/@media \(max-width: 760px\) \{[^@]*\.wf3-shot \{ max-width: none; \}/);
  });

  it("sizes the screen to the room left in the window, so the heading and the picture are never cut off", () => {
    expect(css()).toMatch(/\.wf3-inner > \.wf3-panel \{ flex: 1 1 0; min-height: 0;/);
    expect(css()).toMatch(/\.wf3-shots \.wf3-shot \{ width: min\(100cqw, 160cqh\); max-width: none; \}/);
  });

  it("shows the stage's text once on a phone: the panel keeps the title and the screen, and the screen opens on its own", () => {
    const phone = /@media \(max-width: 760px\) \{[^@]*\}\n/.exec(css())![0];
    expect(phone).toMatch(/\.wf-desc, \.wf2-meta \{ display: none; \}/);
    expect(phone).toMatch(/\.wf-tap \{ display: block;/);
    expect(rule(".wf-m, .wf-tap")).toMatch(/display: none/);
    // the screen is 16:10, so it is not cropped to another shape on any phone
    expect(rule(".wf3-shot")).toMatch(/aspect-ratio: 16 \/ 10/);
    expect(css()).not.toMatch(/aspect-ratio: 16 \/ 7|aspect-ratio: 2 \/ 1/);
    render(<Workflow />);
    expect(document.querySelector(".wf-tap")).toHaveTextContent("Tap the screen to see it full screen");
  });

});

describe("Workflow screens", () => {
  it("shows one screen for the stage, and it changes with the stage", () => {
    const io = stubObserver();
    render(<Workflow />);
    const srcs = () => [...document.querySelectorAll(".wf3-shot img")].map((i) => i.getAttribute("src"));
    expect(srcs()).toEqual([STAGE_SCREENS["01"].src]);
    io.cross(2);
    expect(srcs()).toEqual([STAGE_SCREENS["03"].src]);
  });

  it("fetches every stage's screens as soon as the section mounts, and none is loaded lazily, so a stage never opens on empty boxes", () => {
    const fetched: string[] = [];
    vi.stubGlobal(
      "Image",
      class {
        decoding = "";
        set src(v: string) {
          fetched.push(v);
        }
      }
    );
    render(<Workflow />);
    const all = Object.values(STAGE_SCREENS).map((s) => s.src);
    expect(all).toHaveLength(12);
    expect(fetched.sort()).toEqual([...all].sort());
    expect(document.querySelector(".wf3-shot img[loading]")).toBeNull();
  });

  it("has a compact layout for a phone held sideways: copy beside the screens, with the heading and the numbers kept", () => {
    const block = /@media \(max-height: 520px\) \{[^@]*\}\r?\n/.exec(css())![0];
    expect(block).toMatch(/\.wf3-panel \{ grid-template-columns: minmax\(0, 5fr\) minmax\(0, 6fr\)/);
    expect(block).toMatch(/\.wf2-phases[^}]*display: none/);
  });

  it("shows each screen whole inside the box", () => {
    const img = rule(".wf3-shot img");
    expect(img).toMatch(/top: 0; left: 0;/);
    expect(img).toMatch(/width: 100%; height: 100%/);
  });

  it("never blurs a screen", () => {
    expect(css()).not.toMatch(/blur\(/);
  });
});

describe("the screens", () => {
  it("shows 12 screens, a closer view on the page and the whole one when selected, each with a master and every size made from it", () => {
    const masters = readdirSync("screens-source").filter((f) => /-(usp|close|page)\.png$/.test(f));
    expect(masters).toHaveLength(21);
    const shots = Object.values(STAGE_SCREENS);
    expect(shots).toHaveLength(12);
    for (const s of shots.flatMap((x) => [x, x.full])) {
      expect(masters).toContain(s.src.replace(/^\/screens\/(.+)-\d+\.webp$/, "$1.png"));
      const sizes = s.srcSet.split(", ").map((p) => p.split(" "));
      expect(sizes.map(([, w]) => w)).toEqual(SCREEN_WIDTHS.map((w) => `${w}w`));
      for (const [file] of sizes) expect(existsSync(join("public", file))).toBe(true);
      expect(sizes.map(([file]) => file)).toContain(s.src);
    }
    // a screen that was captured whole has a closer picture for the page
    expect(STAGE_SCREENS["08"].src).toContain("production-close-");
    expect(STAGE_SCREENS["08"].full.src).toContain("production-page-");
  });
  it("is made at the same widths the page asks for", () => {
    expect(readFileSync(join("scripts", "build-screens.mjs"), "utf8")).toContain(`const WIDTHS = [${SCREEN_WIDTHS.join(", ")}];`);
  });
});
