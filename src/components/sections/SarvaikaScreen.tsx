"use client";

import { useState } from "react";
import ImageDialog from "@/components/ImageDialog";
import { SARVAIKA } from "@/data/homeContent";

/** Sarvaika's screen: the conversation close enough to read, and the whole screen on its own when it is selected. */
export default function SarvaikaScreen() {
  const { alt, close, full, note } = SARVAIKA.screen;
  const [open, setOpen] = useState(false);
  return (
    <div className="sarv-demo">
      <button type="button" className="sarv-shot" aria-label="Sarvaika screen: open full screen" onClick={() => setOpen(true)}>
        {/* served as it is: another round of shrinking and compressing would soften the lettering */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={close.src} alt={alt} width={close.width} height={close.height} loading="lazy" />
      </button>
      <p className="sarv-note">{note}</p>
      {open && <ImageDialog label="Sarvaika screen" image={{ ...full, alt }} onClose={() => setOpen(false)} />}
    </div>
  );
}
