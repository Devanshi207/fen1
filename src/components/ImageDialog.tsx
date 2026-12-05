"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

interface Shown {
  src: string;
  srcSet?: string;
  sizes?: string;
  alt: string;
  width: number;
  height: number;
}

/**
 * One picture on its own, over the window: the picture and a Close button, nothing else. Closes with Close, Escape or a click
 * outside the picture. While it is open the page behind does not scroll and focus stays on Close.
 */
export default function ImageDialog({ label, image, onClose }: { label: string; image?: Shown; onClose: () => void }) {
  const closeBtn = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    closeBtn.current?.focus();
    // the page behind does not scroll while the picture is open
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
      // Close is the only control, so Tab stays on it
      if (e.key === "Tab") e.preventDefault();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = before;
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  // rendered into the page body: the panel it was opened from animates, which would otherwise make it the frame of reference for `fixed`
  return createPortal(
    <div className="flow-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={label} className="flow-dlg">
        <button ref={closeBtn} type="button" className="flow-close" onClick={onClose} aria-label="Close">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="flow-dlg-media">
          {image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img {...image} alt={image.alt} className="flow-dlg-img" />
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
