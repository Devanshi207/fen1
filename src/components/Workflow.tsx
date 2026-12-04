"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PHASES, ROADMAP_STAGES } from "@/data/roadmap";
import { STAGE_SCREENS } from "@/data/stageScreens";
import StageDialog from "@/components/StageDialog";

export { PHASES };

/** How much scrolling each stage takes, as a share of the screen height. */
export const STEP_SVH = 24;

/** How wide the screen is drawn, so the browser fetches a picture of the right size. */
const SIZES = "(max-width: 899px) 95vw, min(62vw, 58rem)";

/** The stage's screen. Select it and it opens on its own over the whole window (see StageDialog). */
function Screen({ step, title, onOpen }: { step: string; title: string; onOpen: () => void }) {
  const s = STAGE_SCREENS[step];
  if (!s) return null;
  return (
    <div className="wf3-shots">
      <button type="button" className="wf3-shot" aria-haspopup="dialog" aria-label={`${title} screen: open full screen`} onClick={onOpen}>
        {/* plain img: each size is already made (see data/stageScreens.ts), so nothing is resized again on the way */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={s.src} srcSet={s.srcSet} sizes={SIZES} alt="" width={1280} height={800} decoding="async" />
      </button>
    </div>
  );
}

/**
 * The CRM-to-handover workflow, driven by scrolling: the stage changes as the page moves, and the only thing to click is the screen, which opens it full screen. The section is a tall
 * block with one stage panel held in place (position: sticky) while you scroll past it, and the stage changes as you go,
 * about a quarter of a screen of scrolling for each of the 12 stages. While it is put, one scroll moves one stage. Which stage is showing comes from 12 invisible markers and an
 * IntersectionObserver (no scroll listener, and the page re-renders only when the stage changes). The numbers along the top
 * and the line between them are an indicator, not buttons. For screen readers the whole workflow is a plain list.
 * Each stage shows its description, the FEN1 module it is worked in, the record it leaves, and its screen (with
 * demo data: see data/stageScreens.ts). The look and motion are in app/motion.css (`.wf3-*`, `.wf2-*`).
 */
export default function Workflow() {
  const [active, setActive] = useState(0);

  // every stage's screen is fetched as soon as the section mounts, so a stage never opens on empty white boxes
  useEffect(() => {
    for (const s of Object.values(STAGE_SCREENS)) {
      const img = new Image();
      img.decoding = "async";
      // sizes and the list of sizes first, so the same picture is fetched as the one the page will show
      img.sizes = SIZES;
      img.srcset = s.srcSet;
      img.src = s.src;
    }
  }, []);

  const [opened, setOpened] = useState<number | null>(null);
  const markers = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const total = ROADMAP_STAGES.length;
  const stage = ROADMAP_STAGES[active];
  const phase = PHASES.find((p) => active >= p.from && active <= p.to) ?? PHASES[0];

  // Previous and next: the page scrolls (smoothly) until that stage's marker is in the middle of the screen, so the panel, the
  // scroll position and the arrows always agree.
  const move = (to: number) => {
    const el = markers.current?.querySelector(`[data-i="${Math.max(0, Math.min(total - 1, to))}"]`);
    if (!el) return;
    const r = el.getBoundingClientRect();
    window.scrollBy({ top: r.top + r.height / 2 - window.innerHeight / 2, behavior: "smooth" });
  };

  // the stage whose marker is crossing the middle of the screen is the one to show, in both directions: scrolling down walks
  // through 1 to 12, and coming back up from the next section walks through 12 to 1 before leaving the block at the top.
  useEffect(() => {
    const box = markers.current;
    const track = trackRef.current;
    if (!box || typeof IntersectionObserver === "undefined") return;
    // on a phone a flick of the finger crosses several markers in a moment, so the panel walks to the stage one step at a time
    // (every stage is shown, none is skipped); on a larger screen it goes straight there
    const phone = typeof window.matchMedia === "function" && window.matchMedia("(max-width: 760px)").matches;
    let want = 0;
    let shown = 0;
    let walker: ReturnType<typeof setTimeout> | null = null;
    let lastStep = 0;
    const stepOnce = () => {
      walker = null;
      lastStep = Date.now();
      if (shown === want) return;
      shown += Math.sign(want - shown);
      setActive(shown);
      if (shown !== want) walker = setTimeout(stepOnce, 140);
    };
    const go = (i: number) => {
      if (!phone) return setActive(i);
      want = i;
      if (!walker) stepOnce();
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) go(Number((e.target as HTMLElement).dataset.i));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    box.querySelectorAll("[data-i]").forEach((el) => io.observe(el));

    // A safety net for phones. Observer callbacks and timers can arrive late or not at all while a finger is flicking and the
    // browser's toolbar is sliding in or out, which left the panel on the wrong stage (worst when scrolling back up). So the
    // page position itself is checked too, once a frame while it moves: it works out which marker is at the middle of the
    // screen, and if the panel disagrees (or its stepping has stalled) it puts that right. It only reads the page (these
    // listeners are passive).
    const markerEls = Array.from(box.querySelectorAll<HTMLElement>("[data-i]"));
    const reconcile = () => {
      raf = 0;
      if (!track) return;
      const t = track.getBoundingClientRect();
      const vh = window.innerHeight;
      if (t.bottom < 0 || t.top > vh) return; // the block is off screen: the edge observer handles that
      const mid = vh / 2;
      let index = markerEls.length - 1;
      for (let i = 0; i < markerEls.length; i++) {
        if (markerEls[i].getBoundingClientRect().bottom > mid) {
          index = i;
          break;
        }
      }
      if (!phone) {
        setActive(index);
        return;
      }
      want = index;
      // a stepping chain that has gone quiet for a while is restarted
      if (walker && Date.now() - lastStep > 500) {
        clearTimeout(walker);
        walker = null;
      }
      if (!walker && shown !== want) stepOnce();
    };
    let raf = 0;
    const onMove = () => {
      if (!raf) raf = requestAnimationFrame(reconcile);
    };
    window.addEventListener("scroll", onMove, { passive: true });
    window.addEventListener("resize", onMove, { passive: true });
    window.addEventListener("pageshow", onMove);

    // the whole block leaving the screen (a jump, or a fast scroll that skips markers): above it is stage 1, below it is the last
    const edge = track
      ? new IntersectionObserver((entries) => {
          for (const e of entries) {
            if (e.isIntersecting) continue;
            go(e.boundingClientRect.bottom <= 0 ? ROADMAP_STAGES.length - 1 : 0);
          }
        })
      : null;
    if (track) edge?.observe(track);
    return () => {
      if (walker) clearTimeout(walker);
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onMove);
      window.removeEventListener("resize", onMove);
      window.removeEventListener("pageshow", onMove);
      io.disconnect();
      edge?.disconnect();
    };
  }, []);

  // While the panel is held in place, one scroll (a turn of the wheel, a push on a trackpad, a swipe) moves exactly one stage,
  // however hard it was: left to itself a big one flies past several. Scrolling into the block stops at its first (or, from
  // below, last) stage. Beyond the first and the last stage the page scrolls as usual, as does everything outside the block.
  useEffect(() => {
    const track = trackRef.current;
    const box = markers.current;
    if (!track || !box) return;
    let busy = false; // the scroll that is still going on has had its step
    let since = 0;
    let last = 0;
    let size = 0;

    // where the page has to be for a stage, and what one scroll of `delta` should do from here: a stage to go to, or null
    const aim = (delta: number): { to: number; top: number } | null => {
      const held = track.firstElementChild as HTMLElement;
      const step = (box.firstElementChild as HTMLElement).offsetHeight;
      const t = track.getBoundingClientRect();
      if (!held || !step || !t.height) return null;
      const pin = parseFloat(getComputedStyle(held).top) || 0;
      const into = pin - t.top; // how far the held panel has been scrolled through
      const end = total * step;
      let to: number;
      if (into < -1) {
        if (delta < 0 || into + delta < 0) return null; // above the block, and not reaching it
        to = 0;
      } else if (into > end + 1) {
        if (delta > 0 || into + delta > end) return null; // below it, and not reaching it
        to = total - 1;
      } else {
        to = Math.max(0, Math.min(total - 1, Math.floor(into / step))) + Math.sign(delta);
        if (to < 0 || to >= total) return null;
      }
      return { to, top: window.scrollY + t.top - pin + (to + 0.5) * step };
    };
    const goTo = (top: number) => {
      const still = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top, behavior: still ? "auto" : "smooth" });
    };
    // an open dialog or menu scrolls itself
    const elsewhere = () => document.body.style.overflow === "hidden";

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || elsewhere() || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const delta = e.deltaY * (e.deltaMode === 1 ? 40 : 1);
      const now = Date.now();
      // the same scroll goes on while its events keep coming; a wheel that is kept turning, or a new push, gets another step
      if (busy && now - since > 450 && (now - last > 200 || (now - since > 750 && Math.abs(delta) >= Math.max(40, size)))) busy = false;
      last = now;
      size = Math.abs(delta);
      if (busy) return e.preventDefault();
      const next = aim(delta);
      if (!next) return;
      e.preventDefault();
      busy = true;
      since = now;
      goTo(next.top);
    };

    // a finger: whether the swipe belongs to the block is settled by its first movement, then it moves one stage
    let from: number | null = null;
    let taken: boolean | null = null;
    let stepped = false;
    const onStart = (e: TouchEvent) => {
      from = e.touches.length === 1 ? e.touches[0].clientY : null;
      taken = null;
      stepped = false;
    };
    const onSwipe = (e: TouchEvent) => {
      if (from === null || e.touches.length !== 1 || elsewhere()) return;
      const delta = from - e.touches[0].clientY;
      if (!delta) return;
      const next = stepped ? null : aim(Math.sign(delta));
      if (taken === null) taken = next !== null;
      if (!taken) return;
      if (e.cancelable) e.preventDefault();
      if (next && Math.abs(delta) > 30) {
        stepped = true;
        goTo(next.top);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onSwipe, { passive: false });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onSwipe);
    };
  }, [total]);

  return (
    <section id="roadmap" className="wf3-section sec-teal" aria-labelledby="wf-title">
      <div ref={trackRef} className="wf3-track" data-no-reveal style={{ ["--n" as string]: total, ["--step" as string]: `${STEP_SVH}svh`, ["--p" as string]: active / (total - 1) }}>
        <div className="wf3-stage">
          <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 wf3-inner">
            <div className="wf-head" aria-hidden="true">
              <p className="wf3-heading">From CRM to Handover - One Connected BMS Workflow</p>
              <p className="wf-lede">{total} stages on one job record. Each stage begins with what the previous stage recorded.</p>
            </div>

            <div className="wf3-nav">
              <button type="button" className="wf3-arrow" aria-label="Previous stage" disabled={active === 0} onClick={() => move(active - 1)}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button type="button" className="wf3-arrow" aria-label="Next stage" disabled={active === total - 1} onClick={() => move(active + 1)}>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* phones: one line for where you are, and a bar of 12 segments, instead of the row of 12 numbered circles */}
            <div className="wf-m" aria-hidden="true">
              <div className="wf-m-row">
                <span className="wf-m-phase">{phase.label}</span>
                <span className="wf-m-count">
                  {stage.step}
                  <small> / {total}</small>
                </span>
              </div>
              <div className="wf-m-bar">
                {ROADMAP_STAGES.map((s, i) => (
                  <span key={s.step} className={i < active ? "is-done" : i === active ? "is-now" : ""} onClick={() => move(i)} />
                ))}
              </div>
            </div>

            <div className="wf2-phases tech" aria-hidden="true">
              {PHASES.map((p) => (
                <span key={p.label} className={active > p.to ? "is-done" : active >= p.from ? "is-active" : ""} style={{ gridColumn: `${p.from + 1} / ${p.to + 2}`, ["--f" as string]: active > p.to ? 1 : active >= p.from ? (active - p.from + 1) / (p.to - p.from + 1) : 0 }}>
                  {p.label}
                </span>
              ))}
            </div>
            <div className="wf2-rail" aria-hidden="true">
              <span className="wf2-line" />
              <span className="wf2-fill" />
              <ol className="wf2-nodes">
                {ROADMAP_STAGES.map((s, i) => (
                  <li key={s.step}>
                    <span className={`wf2-node tech ${i === active ? "is-active" : ""} ${i < active ? "is-done" : ""}`} onClick={() => move(i)}>
                      {s.step}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div key={stage.step} className="wf3-panel">
              <div className="wf3-copy" aria-hidden="true">
                <p className="wf-sub tech">{stage.subtitle}</p>
                <p className="wf-title wf3-title">{stage.title}</p>
                <p className="wf-desc">{stage.desc}</p>
                <p className="wf-tap">Tap the screen to see it full screen</p>
                <dl className="wf2-meta">
                  <div>
                    <dt className="tech">Leaves in the record</dt>
                    <dd>{stage.record}</dd>
                  </div>
                </dl>
              </div>
              <Screen step={stage.step} title={stage.title} onOpen={() => setOpened(active)} />
            </div>
          </div>
        </div>

        {opened !== null && (
          <StageDialog
            stage={ROADMAP_STAGES[opened]}
            onClose={() => {
              setOpened(null);
              // focus goes back to the screen that was opened
              queueMicrotask(() => document.querySelector<HTMLElement>(".wf3-shot")?.focus());
            }}
          />
        )}

        {/* the markers: 12 blocks of scrolling, one per stage, held below the middle of the screen when the panel is pinned */}
        <div ref={markers} className="wf3-markers" aria-hidden="true">
          {ROADMAP_STAGES.map((s, i) => (
            <span key={s.step} data-i={i} />
          ))}
        </div>

        {/* what the pinned panel shows, as plain text for screen readers (the panel itself is hidden from them to avoid repeating it) */}
        <div className="sr-only">
          <h2 id="wf-title">From CRM to Handover - One Connected BMS Workflow</h2>
          <ol>
            {ROADMAP_STAGES.map((s) => (
              <li key={s.step}>
                <h3>
                  {s.step} {s.title}: {s.subtitle}
                </h3>
                <p>{s.desc}</p>
                <p>Leaves in the record: {s.record}.</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
