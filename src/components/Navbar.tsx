"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { MENU_PHOTOS } from "@/data/gallery";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { toTopIfHere } from "@/lib/toTop";
import MobileSheet, { PHONE } from "@/components/MobileSheet";

const NAV_LINKS = [
  { name: "Home", href: "/", note: "The FEN1 overview" },
  { name: "About", href: "/about", note: "Why FEN1, and who is behind it" },
  { name: "Solutions", href: "/solutions", note: "Windows and doors, glass railing, façade, and the whole job" },
  { name: "Training", href: "/training", note: "Getting your team up to speed" },
  { name: "Careers", href: "/careers", note: "Work with us" },
  { name: "Contact us", href: "/contact", note: "Enquire or book a meeting" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  // the menu (and its photos) is only built once someone opens it; after that it stays and is shown or hidden with CSS
  const [menuBuilt, setMenuBuilt] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  // the page you are on comes from the address
  const pathname = usePathname() ?? "/";

  // The header gains a shadow once the page has moved: a 1px marker near the top of the page tells us when it has
  // scrolled out of view (IntersectionObserver, so there is no scroll listener)
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = top.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Escape closes the menu; the page behind does not scroll while it is open
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    window.addEventListener("keydown", onKey);
    // narrowed to a phone, which has no button for this menu: close it
    const phone = window.matchMedia?.(PHONE);
    const onWidth = () => phone?.matches && setMobileOpen(false);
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
  }, [mobileOpen]);

  return (
    <>
      <div ref={top} aria-hidden="true" className="absolute left-0 top-5 h-px w-px pointer-events-none" />
      <header data-scrolled={scrolled} className="fixed top-0 left-0 right-0 z-50 bg-header border-b border-line-soft py-3">
        <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 flex items-center justify-between">
          {/* FEN1 Brand Logo */}
          <Link href="/" aria-label="FEN1, home" onClick={toTopIfHere("/", pathname)} className="flex items-center">
            <Image src="/brand/fen1-logo.svg" alt="FEN1" width={973} height={337} loading="eager" className="h-10 sm:h-11 w-auto" />
          </Link>

          {/* Page links, one click away on wide screens (the full-screen menu is for smaller ones) */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-6 xl:gap-8 mx-auto">
            {NAV_LINKS.map((link) => {
              const isCurrentLink = link.href === pathname;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={toTopIfHere(link.href, pathname)}
                  aria-current={isCurrentLink ? "page" : undefined}
                  className={cn("nav-link text-sm font-medium", isCurrentLink ? "text-accent-text" : "text-muted hover:text-ink")}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Menu button for tablets: three lines that fold into a cross (phones have the menu sheet instead) */}
          <button
            onClick={() => {
              setMenuBuilt(true);
              setMobileOpen(!mobileOpen);
            }}
            className="menu-toggle hidden md:flex lg:hidden ml-auto sm:ml-3 items-center gap-2.5 pl-3.5 pr-3 py-2 rounded-xl bg-header border border-brand text-ink hover:bg-surface transition-colors"
            aria-label="Toggle Navigation"
            aria-expanded={mobileOpen}
            data-open={mobileOpen}
          >
            <span className="hidden sm:block text-sm font-medium">{mobileOpen ? "Close" : "Menu"}</span>
            <span className="menu-lines" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </button>
        </div>
      </header>

      {/* Full-screen menu (tablets): links on one side, a photo that follows the link under the pointer on the other */}
      {menuBuilt && (
          <div data-open={mobileOpen} inert={!mobileOpen} className="menu-overlay z-40 bg-page grid md:grid-cols-2 overflow-y-auto font-sans">
            <nav aria-label="Main" className="flex flex-col justify-start md:justify-center px-5 sm:px-10 lg:px-14 pt-24 pb-10 min-h-dvh" onMouseLeave={() => setHovered(null)}>
              <ul className="menu-links">
                {NAV_LINKS.map((link, i) => (
                  <li key={link.name} style={{ "--i": i } as React.CSSProperties} data-dim={hovered !== null && hovered !== link.name}>
                    <Link
                      href={link.href}
                      onClick={(e) => {
                        toTopIfHere(link.href, pathname)(e);
                        setMobileOpen(false);
                      }}
                      onMouseEnter={() => setHovered(link.name)}
                      onFocus={() => setHovered(link.name)}
                      className="flex items-center gap-4 py-2.5 sm:py-4 border-b border-line-soft group"
                    >
                      <span className="text-xs font-semibold text-accent-text tabular-nums w-6">0{i + 1}</span>
                      <span>
                        <span
                          data-current={link.href === pathname}
                          className="menu-link-text block text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight text-ink"
                        >
                          {link.name}
                        </span>
                        <span className="block text-xs sm:text-sm text-muted mt-1">{link.note}</span>
                      </span>
                      <ArrowRight className="ml-auto w-5 h-5 text-accent-text -translate-x-3 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="hidden md:block relative overflow-hidden" aria-hidden="true">
              {NAV_LINKS.map((link, i) => {
                const shown = (hovered ?? NAV_LINKS.find((l) => l.href === pathname)?.name ?? NAV_LINKS[0].name) === link.name;
                const slide = MENU_PHOTOS[i % MENU_PHOTOS.length];
                return (
                  <Image
                    key={link.name}
                    src={slide.src}
                    alt=""
                    fill
                    sizes="50vw"
                    loading={i === 0 ? "eager" : "lazy"}
                    className="object-cover transition-[opacity,transform] duration-700 ease-out"
                    style={{ opacity: shown ? 1 : 0, transform: shown ? "scale(1)" : "scale(1.08)", objectPosition: slide.position }}
                  />
                );
              })}
            </div>
          </div>
      )}

      <MobileSheet links={NAV_LINKS} pathname={pathname} />
    </>
  );
}
