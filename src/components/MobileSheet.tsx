"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import { Briefcase, GraduationCap, Grid2x2, Home, Info, LayoutGrid, MessageSquare, type LucideIcon } from "lucide-react";
import { toTopIfHere } from "@/lib/toTop";

const ICONS: Record<string, LucideIcon> = { "/": Home, "/about": Info, "/solutions": Grid2x2, "/training": GraduationCap, "/careers": Briefcase, "/contact": MessageSquare };
/** Phones only: from this width up the header has its own menu button (and, on wide screens, the page links). */
export const PHONE = "(max-width: 767px)";
/** How far (in pixels) the handle has to be pulled down for the sheet to close. */
const PULL = 30;

/**
 * The menu on phones: a round button in the bottom right corner, by the thumb, slides up a sheet with a large tile for each page
 * and Book a slot under them. Tablets and desktops never see it (CSS).
 */
export default function MobileSheet({ links, pathname }: { links: { name: string; href: string }[]; pathname: string }) {
  // open only on the page it was opened on, so moving to another page (a link, or the Back button) closes it by itself
  const [openOn, setOpenOn] = useState<string | null>(null);
  // the tiles are only built once someone opens the sheet
  const [built, setBuilt] = useState(false);
  const open = openOn === pathname;
  const opener = useRef<HTMLButtonElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const pulledFrom = useRef<number | null>(null);

  const close = () => setOpenOn(null);
  /** Closed on purpose (not by going to a page): the focus goes back to the menu button. */
  const dismiss = () => {
    close();
    opener.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open) return;
    handle.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpenOn(null);
      opener.current?.focus({ preventScroll: true });
    };
    // turned sideways or widened past a phone: the sheet is not there any more, so let the page go
    const phone = window.matchMedia?.(PHONE);
    const onWidth = () => phone && !phone.matches && setOpenOn(null);
    window.addEventListener("keydown", onKey);
    phone?.addEventListener?.("change", onWidth);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.dataset.menu = "open";
    return () => {
      window.removeEventListener("keydown", onKey);
      phone?.removeEventListener?.("change", onWidth);
      document.body.style.overflow = prev;
      delete document.documentElement.dataset.menu;
    };
  }, [open]);

  const pullStart = (e: PointerEvent) => {
    pulledFrom.current = e.clientY;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const pullEnd = (e: PointerEvent) => {
    if (pulledFrom.current !== null && e.clientY - pulledFrom.current > PULL) dismiss();
    pulledFrom.current = null;
  };

  const go = (href: string) => (e: React.MouseEvent<HTMLElement>) => {
    toTopIfHere(href, pathname)(e);
    // another page closes the sheet by arriving; the page you are on closes it here
    if (href === pathname) close();
  };

  return (
    <div className="msheet" data-open={open}>
      <button
        ref={opener}
        type="button"
        className="msheet-open"
        aria-label="Menu"
        aria-expanded={open}
        aria-controls="phone-menu"
        onClick={() => {
          setBuilt(true);
          setOpenOn(pathname);
        }}
      >
        <LayoutGrid aria-hidden="true" />
      </button>
      <div className="msheet-dim" aria-hidden="true" onClick={dismiss} />
      <nav id="phone-menu" className="msheet-panel" aria-label="Phone" aria-hidden={!open}>
        {built && (
          <>
            <button ref={handle} type="button" className="msheet-handle" aria-label="Close the menu" onClick={dismiss} onPointerDown={pullStart} onPointerUp={pullEnd}>
              <i aria-hidden="true" />
            </button>
            <ul>
              {links.map((link) => {
                const Icon = ICONS[link.href] ?? LayoutGrid;
                return (
                  <li key={link.href}>
                    <Link href={link.href} aria-current={link.href === pathname ? "page" : undefined} onClick={go(link.href)}>
                      <Icon aria-hidden="true" />
                      <span>{link.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <Link href="/book" className="msheet-book" onClick={go("/book")}>
              Book a slot
            </Link>
          </>
        )}
      </nav>
    </div>
  );
}
