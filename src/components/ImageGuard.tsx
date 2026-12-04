"use client";

import { useEffect } from "react";

/** Is this the picture or video itself, or the link, button or frame that holds one? */
function onPicture(target: EventTarget | null) {
  if (!(target instanceof Element)) return false;
  if (target.closest("img, picture, video, canvas, svg image")) return true;
  return Boolean(target.closest("a, button, figure, .bau, .client-card, .flow-dlg-media")?.querySelector("img, video, canvas"));
}

/**
 * Keeps the pictures and videos from being copied off the page: no right-click menu on them (so no "Open image in new tab",
 * "Save image" or "Copy image") and no dragging them away. The other half is in app/globals.css (pictures take no pointer or
 * long press and cannot be selected) and in next.config.ts (typing a picture's address into the address bar goes to Home).
 * This only puts people off: whatever a browser can show, someone determined can still capture, with a screenshot if nothing
 * else.
 */
export default function ImageGuard() {
  useEffect(() => {
    const stop = (e: Event) => {
      if (onPicture(e.target)) e.preventDefault();
    };
    document.addEventListener("contextmenu", stop, true);
    document.addEventListener("dragstart", stop, true);
    return () => {
      document.removeEventListener("contextmenu", stop, true);
      document.removeEventListener("dragstart", stop, true);
    };
  }, []);
  return null;
}
