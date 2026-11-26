import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import Workflow, { PHASES, STEP_SVH } from "@/components/Workflow";
import { ROADMAP_STAGES } from "@/data/roadmap";
import { STAGE_SCREENS } from "@/data/stageScreens";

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
  it("has only the ERP screens to click: no links or tabs, and the three screens are the only buttons", () => {
    render(<Workflow />);
    expect(document.querySelector("#roadmap a, #roadmap [role='tab'], #roadmap [tabindex]")).toBeNull();
    const buttons = [...document.querySelectorAll("#roadmap button")];
    expect(buttons.filter((b) => b.classList.contains("wf3-shot"))).toHaveLength(3);
    // the other two are the Previous and Next stage arrows
    expect(buttons.filter((b) => !b.classList.contains("wf3-shot")).map((b) => b.getAttribute("aria-label"))).toEqual(["Previous stage", "Next stage"]);
  });

  it("opens the stage's details when a screen is clicked, with its description, module and record", async () => {
    const io = stubObserver();
    const user = userEvent.setup();
    render(<Workflow />);
    io.cross(2); // Estimation
    const est = ROADMAP_STAGES[2];
    await user.click(screen.getByRole("button", { name: `${est.title}, screen 2 of 3: open details` }));
    const dlg = screen.getByRole("dialog");
    expect(dlg).toHaveAttribute("aria-modal", "true");
    expect(within(dlg).getByRole("heading", { name: est.title })).toBeInTheDocument();
    expect(dlg).toHaveTextContent(est.desc);
    expect(dlg).not.toHaveTextContent("Worked in");
    expect(dlg).toHaveTextContent(est.record);
    expect(dlg).toHaveTextContent("Step 03 of 13");
    // it opens on the screen that was clicked
    expect(dlg.querySelector(".flow-dlg-img")!.getAttribute("src")).toBe(STAGE_SCREENS["03"][1].src);
    expect(within(dlg).getByRole("button", { name: "Close" })).toHaveFocus();
    expect(document.body.style.overflow).toBe("hidden");
  });

  it("closes with Close, Escape or a click outside, gives the page its scrolling back and returns focus to the screen", async () => {
    const user = userEvent.setup();
    render(<Workflow />);
    const open = () => user.click(screen.getByRole("button", { name: /screen 1 of 3: open details/ }));
    await open();
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.body.style.overflow).not.toBe("hidden");
    expect(screen.getByRole("button", { name: /screen 1 of 3: open details/ })).toHaveFocus();
    await open();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    await open();
    await user.click(document.querySelector(".flow-overlay") as HTMLElement);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("moves through all 13 stages inside the dialog, and swaps between the three screens of a stage", async () => {
    const user = userEvent.setup();
    render(<Workflow />);
    await user.click(screen.getByRole("button", { name: /screen 1 of 3: open details/ }));
    const dlg = screen.getByRole("dialog");
    expect(within(dlg).getByRole("button", { name: "Previous step" })).toBeDisabled();
    for (let i = 1; i < ROADMAP_STAGES.length; i++) {
      await user.click(within(dlg).getByRole("button", { name: "Next step" }));
      expect(within(dlg).getByRole("heading", { name: ROADMAP_STAGES[i].title })).toBeInTheDocument();
    }
    expect(within(dlg).getByRole("button", { name: "Next step" })).toBeDisabled();
    const big = () => dlg.querySelector(".flow-dlg-img")!.getAttribute("src");
    const first = big();
    await user.click(within(dlg).getByRole("button", { name: "Screen 3 of 3" }));
    expect(big()).not.toBe(first);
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

  it("never captures the scroll: only passive reading listeners, no wheel handling; the page only scrolls (once, smoothly) when an arrow is clicked", () => {
    const src = readFileSync(join("src", "components", "Workflow.tsx"), "utf8");
    // the only listeners are the passive scroll / resize / pageshow checks that keep the stage right (they read the page, never change it)
    const listeners = [...src.matchAll(/addEventListener\("(\w+)"/g)].map((m) => m[1]);
    expect(listeners.sort()).toEqual(["pageshow", "resize", "scroll"]);
    expect(src).toMatch(/addEventListener\("scroll", onMove, \{ passive: true \}\)/);
    expect(src).not.toMatch(/onWheel|wheel|preventDefault|scrollTo|scrollIntoView|setInterval/);
    expect(src.match(/scrollBy/g)).toHaveLength(1);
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
    expect(rule(".wf3-track")).toMatch(/calc\(var\(--n, 13\) \* var\(--step, 24svh\)/);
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
    expect((document.querySelector(".wf3-track") as HTMLElement).style.getPropertyValue("--p")).toBe(String(5 / 12));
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

  it("coming back up from the next section walks through the stages 13 to 1, the same as going down", () => {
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

  it("has one line and a bar of 13 segments for phones, which follow the stage", () => {
    const io = stubObserver();
    render(<Workflow />);
    const bar = () => [...document.querySelectorAll(".wf-m-bar span")];
    expect(bar()).toHaveLength(ROADMAP_STAGES.length);
    expect(document.querySelector(".wf-m-phase")).toHaveTextContent("Secure");
    expect(document.querySelector(".wf-m-count")).toHaveTextContent("01 / 13");
    io.cross(6);
    expect(document.querySelector(".wf-m-phase")).toHaveTextContent("Execute");
    expect(document.querySelector(".wf-m-count")).toHaveTextContent("07 / 13");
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
    expect(fill()).toEqual([0.25, 0, 0, 0]); // step 1: a quarter of "Secure"
    io.cross(3); // step 4 completes "Secure"
    expect(fill()).toEqual([1, 0, 0, 0]);
    io.cross(4); // step 5 starts "Define"
    expect(fill()).toEqual([1, 0.5, 0, 0]);
    io.cross(5); // step 6 completes "Define"
    expect(fill()).toEqual([1, 1, 0, 0]);
    io.cross(10); // step 11 completes "Execute"
    expect(fill()).toEqual([1, 1, 1, 0]);
    io.cross(11);
    expect(fill()).toEqual([1, 1, 1, 0.5]);
    io.cross(12); // step 13 completes "Deliver"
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
    expect(screen.getByRole("heading", { level: 2, name: "From Enquiry to Handover - One Connected ERP Workflow" })).toBeInTheDocument();
    ROADMAP_STAGES.forEach((s, i) => expect(items[i]).toHaveTextContent(s.desc));
    for (const sel of [".wf-head", ".wf-m", ".wf2-phases", ".wf2-rail", ".wf3-copy"]) expect(document.querySelector(sel)).toHaveAttribute("aria-hidden", "true");
    expect(document.querySelector(".wf3-stage")).not.toHaveAttribute("aria-hidden");
  });

  it("stays short enough to fit under the header on a phone: one column, the main screen across the width and the other two under it", () => {
    expect(css()).toMatch(/@media \(max-width: 899px\) \{[^@]*\.wf3-panel \{ grid-template-columns: minmax\(0, 1fr\)/);
    expect(css()).toMatch(/@media \(max-width: 760px\) \{[^@]*\.wf3-shots \{ display: grid; grid-template-columns: 1fr 1fr;[^@]*\.wf3-shot\.s1 \{ grid-column: 1 \/ -1/);
  });

  it("shows the stage's text once on a phone: the panel keeps the title and the screens, and the details are in the window a screen opens", () => {
    const phone = /@media \(max-width: 760px\) \{[^@]*\}\n/.exec(css())![0];
    expect(phone).toMatch(/\.wf-desc, \.wf2-meta \{ display: none; \}/);
    expect(phone).toMatch(/\.wf-tap \{ display: block;/);
    expect(rule(".wf-m, .wf-tap")).toMatch(/display: none/);
    // the screens are 16:10, so they are not cropped, and all three stay on every phone
    expect(phone).toMatch(/\.wf3-shot\.s1, \.wf3-shot\.s2, \.wf3-shot\.s3 \{ aspect-ratio: 16 \/ 10; \}/);
    expect(css()).not.toMatch(/\.wf3-shot\.s2, \.wf3-shot\.s3 \{ display: none; \}/);
    expect(css()).not.toMatch(/aspect-ratio: 16 \/ 7|aspect-ratio: 2 \/ 1/);
    render(<Workflow />);
    expect(document.querySelector(".wf-tap")).toHaveTextContent("Tap a screen to open the details");
  });

  it("blurs the other screens only where there is a pointer to hover with, not after a tap on a phone", () => {
    expect(css()).toMatch(/@media \(hover: hover\) \{\s*\.wf3-shots:has\(\.wf3-shot:hover\) \.wf3-shot \{/);
  });
});

describe("Workflow screens", () => {
  it("shows three ERP screens for the stage, the main one first, and they change with the stage", () => {
    const io = stubObserver();
    render(<Workflow />);
    const srcs = () => [...document.querySelectorAll(".wf3-shot img")].map((i) => i.getAttribute("src"));
    expect(srcs()).toEqual(STAGE_SCREENS["01"].map((s) => s.src));
    io.cross(2);
    expect(srcs()).toEqual(STAGE_SCREENS["03"].map((s) => s.src));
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
    const all = Object.values(STAGE_SCREENS).flatMap((shots) => shots.map((s) => s.src));
    expect(all).toHaveLength(39);
    expect(fetched.sort()).toEqual([...all].sort());
    expect(document.querySelector(".wf3-shot img[loading]")).toBeNull();
  });

  it("has a compact layout for a phone held sideways: copy beside the screens, with the heading and the numbers kept", () => {
    const block = /@media \(max-height: 520px\) \{[^@]*\}\r?\n/.exec(css())![0];
    expect(block).toMatch(/\.wf3-panel \{ grid-template-columns: minmax\(0, 5fr\) minmax\(0, 6fr\)/);
    expect(block).toMatch(/\.wf2-phases[^}]*display: none/);
  });

  it("puts the main screen big in the middle with a smaller one on each side", () => {
    expect(rule(".wf3-shot.s1")).toMatch(/order: 2/);
    expect(rule(".wf3-shot.s1")).toMatch(/flex-grow: 3/);
    expect(rule(".wf3-shot.s2")).toMatch(/order: 1/);
    expect(rule(".wf3-shot.s3")).toMatch(/order: 3/);
    expect(rule(".wf3-shot")).toMatch(/flex: 1 1 0/);
  });

  it("makes a screen big when it is pointed at, and shrinks and blurs the other two, only while one is pointed at", () => {
    const text = css();
    const others = /\.wf3-shots:has\(\.wf3-shot:hover\) \.wf3-shot \{[^}]*\}/.exec(text)![0];
    expect(others).toMatch(/flex-grow: 1/);
    expect(others).toMatch(/filter: blur\(3px\)/);
    expect(others).toMatch(/opacity: 0\.7/);
    const pointed = /\.wf3-shots:has\(\.wf3-shot:hover\) \.wf3-shot:hover \{[^}]*\}/.exec(text)![0];
    expect(pointed).toMatch(/flex-grow: 3/);
    expect(pointed).toMatch(/filter: none/);
    expect(pointed).toMatch(/opacity: 1/);
  });

  it("is the only place anything is blurred, and only on hover", () => {
    const blurred = css().split("\n").filter((l) => /blur\(/.test(l));
    expect(blurred).toHaveLength(1);
    expect(blurred[0]).toContain(".wf3-shots:has(.wf3-shot:hover) .wf3-shot");
  });
});

describe("demo ERP screens", () => {
  it("ships 39 wireframe screens, clearly marked as demo images", () => {
    const files = readdirSync(join("public", "erp"));
    expect(files).toHaveLength(39);
    for (const f of files) {
      const svg = readFileSync(join("public", "erp", f), "utf8");
      expect(svg).toContain("DEMO IMAGE");
      const words = [...svg.matchAll(/<text[^>]*>([^<]*)</g)].map((m) => m[1]).join(" ");
      expect(words.replace(/FEN1/g, "")).not.toMatch(/\d/); // no figures in the lettering: skeleton shapes only
    }
  });
  it("points every stage at files that exist", () => {
    for (const shots of Object.values(STAGE_SCREENS)) for (const s of shots) expect(existsSync(join("public", s.src))).toBe(true);
  });
});
