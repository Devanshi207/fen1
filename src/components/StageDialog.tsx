"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import type { RoadmapStage } from "@/data/roadmap";
import { STAGE_SCREENS } from "@/data/stageScreens";

/**
 * A workflow stage's whole screen on its own, over the window: the picture and a Close button, nothing else. Closes with Close,
 * Escape or a click outside the picture. While it is open the page behind does not scroll and focus stays on Close. Used by the
 * home page Workflow (its screen was selected). The pictures are the ones in data/stageScreens.ts.
 */
export default function StageDialog({ stage, onClose }: { stage: RoadmapStage; onClose: () => void }) {
  const closeBtn = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });
  const shot = STAGE_SCREENS[stage.step];

  useEffect(() => {
    closeBtn.current?.focus();
    // the page behind does not scroll while the screen is open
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
      <div role="dialog" aria-modal="true" aria-label={`${stage.title} screen`} className="flow-dlg">
        <button ref={closeBtn} type="button" className="flow-close" onClick={onClose} aria-label="Close">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="flow-dlg-media">
          {shot && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shot.full.src} srcSet={shot.full.srcSet} sizes="min(100vw, 128vh)" alt={shot.alt} width={1280} height={800} className="flow-dlg-img" />
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
