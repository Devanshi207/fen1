"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { toTopIfHere } from "@/lib/toTop";
import Image from "next/image";
import { ArrowRight, X } from "lucide-react";
import { CONTACT, SOCIAL } from "@/data/contact";

const LEGAL = {
  privacy: {
    title: "Privacy policy",
    points: [
      "When you use the enquiry or careers form we receive what you type: your name, company, work email, phone number, business details and message.",
      "We use it only to reply to your enquiry, to arrange a demonstration or to consider a job application. Enquiries are kept in our admin inbox until the team has dealt with them. We do not sell it.",
      "This site does not run advertising trackers and sets no cookies. To see which countries visit and for how long, it counts visits, page views and the time pages are open, by country and day. No IP address, name or page address is kept with those counts. A browser that sends Do Not Track or Global Privacy Control is not counted.",
      "To see, correct or delete what you sent us, write to us through the Contact section.",
    ],
  },
  terms: {
    title: "Terms of service",
    points: [
      "The information on this site describes FEN1 and is provided for general information. It is not a contract or a quotation.",
      "Scope, pricing and delivery for any FEN1 implementation are agreed in a separate written proposal.",
      "Names, images and text on this site belong to FEN1 Systems and may not be reused without permission.",
      "We may update this site and these terms from time to time.",
    ],
  },
  security: {
    title: "Enterprise security",
    points: [
      "Enquiries sent through this site travel over an encrypted connection.",
      "FEN1 uses role-based permissions, so each person only sees the modules and records their role needs.",
      "For a security questionnaire or a review of how your data would be handled, contact us and we will go through it with your IT team.",
    ],
  },
} as const;

type LegalKey = keyof typeof LEGAL;

/** The company marks (the icon set used here has none). */
const MARKS: Record<(typeof SOCIAL)[number]["name"], React.ReactNode> = {
  LinkedIn: (
    <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </g>
  ),
  Instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <path d="M17.5 6.5h.01" />
    </g>
  ),
  "X (formerly Twitter)": (
    <path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  ),
  Facebook: <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
};

function LegalDialog({ id, onClose }: { id: LegalKey; onClose: () => void }) {
  const closeBtn = useRef<HTMLButtonElement>(null);
  const doc = LEGAL[id];
  useEffect(() => {
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[color-mix(in_srgb,var(--bg)_85%,transparent)]" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={doc.title} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-2xl bg-card p-6 sm:p-8 border border-line-soft shadow-[0_24px_48px_-28px_color-mix(in_srgb,var(--ink)_35%,transparent)] text-ink">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-[length:var(--fs-h3)] font-semibold tracking-tight">{doc.title}</h2>
          <button ref={closeBtn} type="button" onClick={onClose} aria-label="Close" className="shrink-0 [&>svg]:!transform-none active:!transform-none rounded-md border border-line-soft p-1.5 text-muted transition-colors hover:border-accent hover:text-accent-text">
            <X className="w-4 h-4" />
          </button>
        </div>
        <ul className="mt-4 space-y-3 text-sm text-muted leading-relaxed list-disc pl-5">
          {doc.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <Link href="/contact#question" onClick={onClose} className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-accent-text foot-link">
          <span>Questions? Contact us</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

export default function Footer() {
  const pathname = usePathname();
  const [legal, setLegal] = useState<LegalKey | null>(null);
  const close = () => setLegal(null);
  return (
    <footer className="bg-footer text-muted border-t border-line-soft relative font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        {/* Main Columns */}
        <div className="grid grid-cols-2 md:grid-cols-12 gap-8 pb-14 border-b border-line-soft">
          {/* Brand Col */}
          <div className="col-span-2 md:col-span-4 space-y-4">
            <Link href="/" aria-label="FEN1, home" onClick={toTopIfHere("/", pathname)} className="inline-flex">
              <Image src="/brand/fen1-logo.svg" alt="FEN1" width={973} height={337} className="h-14 w-auto" />
            </Link>
            <p className="text-sm text-muted max-w-sm leading-relaxed">
              Business management system for the fenestration industry, from Kyozon.
            </p>
          </div>

          {/* Column 2: Solutions */}
          <div className="col-span-1 md:col-span-2 space-y-3">
            <span className="foot-head text-[13px] text-accent-text block font-medium">
              Solutions
            </span>
            <ul className="space-y-1.5 text-xs">
              <li><Link href="/solutions#windows-doors" className="hover:text-ink transition-colors">Windows & Doors</Link></li>
              <li><Link href="/solutions#glass-railing" className="hover:text-ink transition-colors">Glass Railing</Link></li>
              <li><Link href="/solutions#facades" className="hover:text-ink transition-colors">Façade</Link></li>
            </ul>
          </div>

          {/* Column 3: Resources */}
          <div className="col-span-1 md:col-span-2 space-y-3">
            <span className="foot-head text-[13px] text-accent-text block font-medium">
              Resources
            </span>
            <ul className="space-y-1.5 text-xs">
              <li><Link href="/training" className="hover:text-ink transition-colors">Training</Link></li>
              <li><Link href="/contact#question" className="hover:text-ink transition-colors">Technical support</Link></li>
              <li><a href="/downloads/FEN1-brochure.pdf" download className="hover:text-ink transition-colors">Brochure (PDF)</a></li>
              <li><Link href="/contact#faq" className="hover:text-ink transition-colors">FAQ</Link></li>
            </ul>
          </div>

          {/* Column 4: About us & Legal */}
          <div className="col-span-1 md:col-span-2 space-y-3">
            <span className="foot-head text-[13px] text-accent-text block font-medium">
              About us
            </span>
            <ul className="space-y-1.5 text-xs">
              <li><Link href="/about" className="hover:text-ink transition-colors">About FEN1</Link></li>
              <li className="foot-head pt-2 text-[13px] text-accent-text font-medium">Legal</li>
              <li><button type="button" onClick={() => setLegal("privacy")} className="text-xs hover:text-ink transition-colors cursor-pointer">Privacy policy</button></li>
              <li><button type="button" onClick={() => setLegal("terms")} className="text-xs hover:text-ink transition-colors cursor-pointer">Terms of service</button></li>
              <li><button type="button" onClick={() => setLegal("security")} className="text-xs hover:text-ink transition-colors cursor-pointer">Enterprise security</button></li>
            </ul>
          </div>

          {/* Column 5: Contact us */}
          <div className="col-span-1 md:col-span-2 space-y-3">
            <span className="foot-head text-[13px] text-accent-text block font-medium">
              Contact us
            </span>
            <ul className="space-y-1.5 text-xs">
              <li><Link href="/contact#question" className="hover:text-ink transition-colors">Contact us</Link></li>
              <li><a href={`tel:${CONTACT.phoneTel}`} className="hover:text-ink transition-colors">{CONTACT.phone}</a></li>
              <li><a href={`mailto:${CONTACT.email}`} className="hover:text-ink transition-colors">{CONTACT.email}</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <span>© {new Date().getFullYear()} FEN1 SYSTEMS. All rights reserved.</span>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span>FEN1 by Kyozon</span>
            <ul className="flex items-center" aria-label="FEN1 on social media">
              {SOCIAL.map((x) => (
                <li key={x.name}>
                  <a href={x.url} target="_blank" rel="noopener noreferrer" aria-label={x.name} className="!inline-flex h-11 w-11 items-center justify-center rounded-md text-muted transition-colors hover:text-ink">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                      {MARKS[x.name]}
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      {legal && <LegalDialog id={legal} onClose={close} />}
    </footer>
  );
}
