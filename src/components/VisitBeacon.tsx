"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** A browser that asks not to be tracked (Do Not Track or Global Privacy Control) is not counted at all. */
const optedOut = () => navigator.doNotTrack === "1" || (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

function send(body: Record<string, unknown>) {
  if (optedOut()) return;
  const data = JSON.stringify(body);
  try {
    if (typeof navigator.sendBeacon === "function" && navigator.sendBeacon("/api/visit", new Blob([data], { type: "application/json" }))) return;
    void fetch("/api/visit", { method: "POST", headers: { "Content-Type": "application/json" }, body: data, keepalive: true }).catch(() => {});
  } catch {
    /* counting a visit must never get in the visitor's way */
  }
}

/**
 * Tells /api/visit about each page view, about the first view of a browser tab session (one visit), and about the seconds the page
 * was in front of the visitor (sent when the tab is hidden or closed, and every 30 seconds). It sets no cookie and keeps nothing on the
 * device except a flag in sessionStorage that says this tab has already been counted as a visit.
 */
export default function VisitBeacon() {
  const pathname = usePathname();

  useEffect(() => {
    let visit = true;
    try {
      visit = !sessionStorage.getItem("fen1-visit");
      sessionStorage.setItem("fen1-visit", "1");
    } catch {
      /* private mode: every load counts as a visit */
    }
    send({ view: true, visit });
  }, [pathname]);

  useEffect(() => {
    let since: number | null = document.visibilityState === "visible" ? Date.now() : null;
    let owed = 0;
    const flush = () => {
      if (since !== null) {
        owed += (Date.now() - since) / 1000;
        since = Date.now();
      }
      const seconds = Math.floor(owed);
      if (seconds > 0) {
        send({ seconds });
        owed -= seconds;
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        flush();
        since = null;
      } else since = Date.now();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    const timer = setInterval(flush, 30000);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      clearInterval(timer);
    };
  }, []);

  return null;
}
