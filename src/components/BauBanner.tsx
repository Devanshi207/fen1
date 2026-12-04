"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const subscribe = () => () => {};
const POSTER = "/video/bau-2027-official-poster-1080.jpg";
const LABEL = "We are participating in BAU 2027, 11 to 15 January 2027, Messe München, Hall B4, Stand 527. Meet us there.";

/**
 * Home, right of the headline: a 12.6 second silent video (public/video/bau-2027-story-fen1-grey-bms-720.mp4): we are participating in BAU 2027, the
 * dates, Hall B4 and Stand 527, the official banner exactly as the fair supplied it, "Meet us there" and "Thank you". It always plays by itself, muted and in a loop (browsers allow that without a click). The effect starts it (after the opening splash, if there is one) and asks again in case the browser held it back, when the page becomes visible again and on the first touch.
 *
 * The page is sent with the poster picture here, and the video element is put in only once the page is running. Video tools in
 * a browser (a playback speed panel, say) add their own controls beside any video they find, and if they find it in the page
 * as it arrives, the page no longer matches what the server sent and has to be rebuilt, which restarts the opening splash.
 */
export default function BauBanner() {
  const video = useRef<HTMLVideoElement>(null);
  const running = useSyncExternalStore(subscribe, () => true, () => false);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.muted = true;
    // the opening splash is playing: leave the processor to it. The video starts a moment after the splash has gone, so the
    // page's own entrance and the video starting up (the heaviest step) do not land in the same instant
    let holdUntil = 0;
    const start = () => {
      if (document.documentElement.dataset.intro || Date.now() < holdUntil) return;
      try {
        void v.play()?.catch(() => {});
      } catch {
        /* nothing to do: the poster stays */
      }
    };
    start();
    const again = () => v.paused && start();
    let later = 0;
    const waiting = new MutationObserver(() => {
      if (document.documentElement.dataset.intro) return;
      holdUntil = Date.now() + 800;
      window.clearTimeout(later);
      later = window.setTimeout(again, 820);
    });
    waiting.observe(document.documentElement, { attributes: true, attributeFilter: ["data-intro"] });
    document.addEventListener("visibilitychange", again);
    window.addEventListener("pointerdown", again, { once: true });
    v.addEventListener("canplay", again);
    // a tap or click must never leave it stopped: if it pauses while the page is in front, it carries on
    const resume = () => document.visibilityState === "visible" && start();
    v.addEventListener("pause", resume);
    return () => {
      waiting.disconnect();
      window.clearTimeout(later);
      document.removeEventListener("visibilitychange", again);
      window.removeEventListener("pointerdown", again);
      v.removeEventListener("canplay", again);
      v.removeEventListener("pause", resume);
    };
  }, [running]);

  return (
    <div className="bau hero-seq" style={{ ["--hs" as string]: "340ms" }}>
      {running ? (
        <video ref={video} className="bau-video" muted loop playsInline preload="auto" poster={POSTER} aria-label={LABEL}>
          <source src="/video/bau-2027-story-fen1-grey-bms-720.mp4" type="video/mp4" />
        </video>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- the same picture the video shows until it plays
        <img className="bau-video" src={POSTER} alt={LABEL} />
      )}
    </div>
  );
}
