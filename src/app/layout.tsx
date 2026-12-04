import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import ImageGuard from "@/components/ImageGuard";
import { fontVariables } from "@/config/fonts";
import { activeColors, themeCss } from "@/config/theme";
import { SITE_URL } from "@/lib/site";
import "./globals.css";
import "./motion.css";
import "./sections.css";

export const viewport: Viewport = {
  themeColor: activeColors().bg,
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "FEN1 | Business management system for window, door and façade makers",
    template: "%s | FEN1",
  },
  description:
    "FEN1 is a business management system for window, door and façade makers: one connected record from enquiry to handover, covering estimation, production, stock, dispatch and installation.",
  keywords: [
    "FEN1",
    "Fen1 Business Management System",
    "Glass Business Management System",
    "Curtain Wall Business Management System",
    "Facade Business Management System",
    "Kyozon",
    "Window Business Management System",
    "Windows and Doors Business Management System",
    "Glazing Business Management System",
    "Fenestration Business Management System",
    "Aluminium Fabrication Business Management System",
    "Glass Manufacturing Business Management System",
    "Window Manufacturing Software",
    "Glass Project Management Software",
    "Fenestration Management Software",
  ],
  authors: [{ name: "FEN1 Systems" }],
  openGraph: {
    type: "website",
    siteName: "FEN1",
    locale: "en",
    title: "FEN1 | Business management system for window, door and façade makers",
    description: "One connected record from the first enquiry to final handover, built for window, door and façade makers.",
    images: [{ url: "/brand/fen1-share.png", width: 1200, height: 630, alt: "FEN1: business management system for window, door and façade makers" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "FEN1 | Business management system for window, door and façade makers",
    description: "One connected record from the first enquiry to final handover, built for window, door and façade makers.",
    images: ["/brand/fen1-share.png"],
  },
};

const HOME_FLAG = `try{var d=document.documentElement,s=sessionStorage;if(location.pathname==="/"&&!location.hash&&!s.getItem("fen1-intro-seen")){var t=+s.getItem("fen1-splash-t0");if(t&&Date.now()-t>8000){s.removeItem("fen1-splash-t0")}d.dataset.intro="1";addEventListener("message",function(e){if(e.data==="fen1-splash-end"){window.__fen1SplashEnded=1;dispatchEvent(new Event("fen1-splash-end"))}});setTimeout(function(){d.removeAttribute("data-intro")},14000)}}catch(e){}`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`h-full antialiased ${fontVariables}`}>
      <head>
        {/* The look of the whole site comes from two files: the colours, shape and any custom CSS from src/config/theme.config.ts, and all the fonts and type sizes from src/config/fonts.ts. It is written here, before anything paints, so a page never shows the wrong colours or font first. */}
        <style id="fen1-theme" dangerouslySetInnerHTML={{ __html: themeCss() }} />
        {/* Runs at once, before anything paints (next/script's beforeInteractive waits for the site's JavaScript, which is too late): on a first visit to the top of the page it marks the document (data-intro). That alone shows the opening splash below (CSS: html[data-intro] .intro), so the animation starts on the first paint, before the page's own scripts have run, and the home page never shows before it. It forgets an old start time (the splash notes when it really began, so if the page is reloaded or rebuilt while it plays, it carries on from where it was instead of starting over), lets the page hear when the animation has ended, and releases everything after 14 seconds whatever happens. */}
        <script dangerouslySetInnerHTML={{ __html: HOME_FLAG }} />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-page text-ink selection:bg-accent-mark selection:text-on-accent">
        {/* The opening splash: part of the page itself (not added by a script), so nothing that happens while the page starts up, such as a browser extension changing the page, can take it away. Hidden unless the script above marked a first visit; lazy, so a repeat visit never even downloads it. */}
        <div id="fen1-cover" className="intro" role="status" aria-label="Loading FEN1">
          <iframe className="intro-frame" src="/brand/fen1-splash.html" title="" aria-hidden="true" tabIndex={-1} loading="lazy" />
        </div>
        {/* A boundary around the page: if something in the browser changes the page while it starts up and it no longer matches what the server sent, React repairs only what is inside the boundary, never the splash above it. */}
        <Suspense>{children}</Suspense>
        <ImageGuard />
      </body>
    </html>
  );
}
