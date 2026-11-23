import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./motion.css";
import "./sections.css";

// Headings: IBM Plex Sans. Body and small labels: Inter. Both are served from the project's own packages, so the build never downloads fonts.
const display = localFont({
  src: [
    { path: "../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-700-normal.woff2", weight: "700", style: "normal" }
  ],
  variable: "--font-plex",
  display: "swap",
});
const body = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: {
    default: "FEN1 | ERP for aluminium fabrication, glass processing and glazing",
    template: "%s | FEN1",
  },
  description:
    "FEN1 is a purpose-built ERP solution designed specifically for the window, door and façade industry.",
  keywords: [
    "FEN1",
    "Fen1 ERP",
    "Fen1 ERP Software",
    "Glass ERP",
    "Curtain Wall ERP",
    "Facade ERP",
    "Kyozon",
    "Window ERP",
    "Windows and Doors ERP",
    "Glazing ERP",
    "Fenestration ERP",
    "Aluminium Fabrication ERP",
    "Glass Manufacturing ERP",
    "Window Manufacturing Software",
    "Glass Project Management Software",
    "Fenestration Management Software",
  ],
  authors: [{ name: "FEN1 Systems" }],
};

const HOME_FLAG = `try{var d=document.documentElement,s=sessionStorage;if(location.pathname==="/"&&!location.hash&&!s.getItem("fen1-intro-seen")){var n=Date.now(),t=+s.getItem("fen1-splash-t0");if(!t||n-t>8000){s.setItem("fen1-splash-t0",String(n))}d.dataset.intro="1";addEventListener("message",function(e){if(e.data==="fen1-splash-end"){window.__fen1SplashEnded=1;dispatchEvent(new Event("fen1-splash-end"))}});setTimeout(function(){d.removeAttribute("data-intro")},14000)}}catch(e){}`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`h-full antialiased ${display.variable} ${body.variable}`}>
      <head>
        {/* Runs at once, before anything paints (next/script's beforeInteractive waits for the site's JavaScript, which is too late): on a first visit to the top of the page it marks the document (data-intro). That alone shows the opening splash below (CSS: html[data-intro] .intro), so the animation starts on the first paint, before the page's own scripts have run, and the home page never shows before it. It notes when the splash began (so if the page is reloaded or rebuilt while it plays, the splash carries on from where it was instead of starting over), lets the page hear when the animation has ended, and releases everything after 14 seconds whatever happens. */}
        <script dangerouslySetInnerHTML={{ __html: HOME_FLAG }} />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-white text-[#1E2B45] selection:bg-[#0078D4] selection:text-[#FFFFFF]">
        {/* The opening splash: part of the page itself (not added by a script), so nothing that happens while the page starts up, such as a browser extension changing the page, can take it away. Hidden unless the script above marked a first visit; lazy, so a repeat visit never even downloads it. */}
        <div id="fen1-cover" className="intro" role="status" aria-label="Loading FEN1">
          <iframe className="intro-frame" src="/brand/fen1-splash.html" title="" aria-hidden="true" tabIndex={-1} loading="lazy" />
        </div>
        {/* A boundary around the page: if something in the browser changes the page while it starts up and it no longer matches what the server sent, React repairs only what is inside the boundary, never the splash above it. */}
        <Suspense>{children}</Suspense>
      </body>
    </html>
  );
}
