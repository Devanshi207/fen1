export interface StageScreen {
  src: string;
  alt: string;
}

/**
 * Three ERP screens for each workflow stage, keyed by the stage's step number ("01" ... "12").
 *
 * RIGHT NOW THESE ARE DEMO IMAGES: wireframe placeholders in /public/erp, marked "Demo image" on the picture and showing no
 * data. To use real FEN1 screenshots, put them in /public/erp and change the file names below (keep three per stage; PNG,
 * WebP or JPG at 1600x1000 or similar, 16:10 works best). Nothing else needs to change.
 */
const slugs: Record<string, { slug: string; title: string }> = {
  "01": { slug: "crm", title: "CRM" },
  "02": { slug: "estimation", title: "Estimation" },
  "03": { slug: "survey", title: "Survey" },
  "04": { slug: "design", title: "Design" },
  "05": { slug: "project-management", title: "Project management" },
  "06": { slug: "purchase", title: "Purchase management" },
  "07": { slug: "store", title: "Store" },
  "08": { slug: "production", title: "Production" },
  "09": { slug: "quality-control", title: "Quality control" },
  "10": { slug: "logistics", title: "Logistics and dispatch" },
  "11": { slug: "installation", title: "Installation" },
  "12": { slug: "handover", title: "Handover" },
};

export const STAGE_SCREENS: Record<string, StageScreen[]> = Object.fromEntries(
  Object.entries(slugs).map(([step, { slug, title }]) => [
    step,
    [1, 2, 3].map((n) => ({ src: `/erp/${slug}-${n}.webp`, alt: `Demo image of FEN1's ${title} screen ${n} (to be replaced with a real screenshot)` })),
  ])
);
