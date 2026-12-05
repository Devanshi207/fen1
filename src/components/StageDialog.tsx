"use client";

import ImageDialog from "@/components/ImageDialog";
import type { RoadmapStage } from "@/data/roadmap";
import { STAGE_SCREENS } from "@/data/stageScreens";

/** A workflow stage's whole screen on its own, over the window (see ImageDialog). The pictures are the ones in data/stageScreens.ts. */
export default function StageDialog({ stage, onClose }: { stage: RoadmapStage; onClose: () => void }) {
  const shot = STAGE_SCREENS[stage.step];
  const image = shot && { src: shot.full.src, srcSet: shot.full.srcSet, sizes: "min(100vw, 128vh)", alt: shot.alt, width: 1280, height: 800 };
  return <ImageDialog label={`${stage.title} screen`} image={image} onClose={onClose} />;
}
