"use client";

import { useEffect, useSyncExternalStore } from "react";

const subscribe = () => () => {};
const armed = () => !!document.documentElement.dataset.intro;

/** Remembered for the tab's session, so the splash plays on the first visit only (see HOME_FLAG in app/layout). */
export const INTRO_SEEN = "fen1-intro-seen";
/** The animation is about 4.4 seconds; if it never reports that it has finished, the splash leaves anyway. */
export const MAX_MS = 7000;
export const FADE_MS = 300;
export const INTRO_ART = "/brand/fen1-splash.html";

/**
 * The opening splash for the home page: an animated vector drawing of the FEN1 logo (public/brand/fen1-splash.html).
 * It starts close up on the middle of the building, the windows light up one by one, a beam of light crosses the whole
 * screen, and the camera pulls back until the whole logo is in view, and the page follows at once. Every moving part is
 * moved by the graphics card, so it stays smooth even while the page behind it is still starting up. Being vector it stays
 * sharp on any screen, and the logo is sized to always fit whole: upright phone, tablet or wide monitor.
 *
 * A small script in app/layout marks a first visit (data-intro) and the cover in the layout's own markup then shows on the
 * very first paint, so there is no waiting for the page's own scripts, and it cannot be lost if the page has to be rebuilt
 * while it starts up (a browser extension changing the page, say). This component takes over once the page is running: it
 * lets the splash go the moment the drawing reports that its last move has ended (or straight away if that already
 * happened), fades it out, and releases the page, whose hero sequence has been held back until then.
 * It does not play again for the rest of the tab's session, and never on navigation between pages.
 */
export default function HomeIntro() {
  const playing = useSyncExternalStore(subscribe, armed, () => false);

  useEffect(() => {
    if (!playing) return;
    const root = document.documentElement;
    root.dataset.intro = "playing";
    const cover = document.getElementById("fen1-cover");
    let fade = 0;
    const leave = () => {
      if (fade) return;
      try {
        // seen once it has played; if the page is reloaded before that, the splash carries on (see HOME_FLAG)
        sessionStorage.setItem(INTRO_SEEN, "1");
      } catch {
        // storage unavailable: it will simply play again next time
      }
      cover?.classList.add("is-out");
      fade = window.setTimeout(() => {
        delete root.dataset.intro; // the cover hides itself with it (CSS), it is part of the page and stays in place
      }, FADE_MS);
    };
    const limit = window.setTimeout(leave, MAX_MS);
    const ended = () => {
      window.clearTimeout(limit);
      leave();
    };
    if ((window as unknown as { __fen1SplashEnded?: number }).__fen1SplashEnded) ended();
    else window.addEventListener("fen1-splash-end", ended, { once: true });
    return () => {
      window.clearTimeout(limit);
      window.removeEventListener("fen1-splash-end", ended);
    };
  }, [playing]);

  return null;
}
