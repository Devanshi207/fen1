export interface Picture {
  /** The picture for a browser that cannot choose a size */
  src: string;
  /** Every size it is made in: the browser takes the one that suits the space and the screen */
  srcSet: string;
}

export interface StageScreen extends Picture {
  /** The whole screen, shown when the picture on the page is selected. The picture on the page itself is a closer view. */
  full: Picture;
  alt: string;
}

/** The widths each screen is made in. Must match WIDTHS in scripts/build-screens.mjs. */
export const SCREEN_WIDTHS = [400, 640, 960, 1280, 1920, 2560, 3840];

/**
 * The screen of the system that shows what each workflow stage does best, keyed by the stage's step number ("01" ... "12"):
 * the screen's own area only, without the side menu or the top bar, with demo data.
 *
 * Each stage has two pictures. On the page it is a closer view, so its words can be read in a box a few hundred pixels wide:
 * screens-source/*-close.png (and *-usp.png). Selected, it opens as the whole screen down to its end: *-page.png (a *-usp
 * capture is both). The pictures the site shows are made from those masters (16:10) into public/screens/ by
 * `node scripts/build-screens.mjs`. Run it after changing a master. If a picture that is already published changes, give it a new
 * file name, so no visitor is shown an old copy. The SVG masters there (earlier module pages) are not shown.
 */
const screens: Record<string, { slug: string; set: "usp" | "page"; title: string; shows: string }> = {
  "01": { slug: "crm", set: "page", title: "CRM", shows: "the opportunity board from new enquiries to won" },
  "02": { slug: "estimation", set: "usp", title: "Estimation", shows: "the window designer with price, weight and structural check" },
  "03": { slug: "survey", set: "usp", title: "Survey", shows: "an opening measured on site and compared with the quoted size" },
  "04": { slug: "design", set: "usp", title: "Design", shows: "the profile cutting plan with bar layouts and scrap" },
  "05": { slug: "project-management", set: "page", title: "Project management", shows: "the project schedule as a Gantt chart" },
  "06": { slug: "purchase", set: "page", title: "Purchase management", shows: "vendor quotations compared with a recommended vendor" },
  "07": { slug: "store", set: "page", title: "Store", shows: "stock by lot and location" },
  "08": { slug: "production", set: "page", title: "Production", shows: "the progress of an order through each workshop stage" },
  "09": { slug: "quality-control", set: "page", title: "Quality control", shows: "a final check answered item by item" },
  "10": { slug: "logistics", set: "page", title: "Logistics and dispatch", shows: "a packing list with the windows packed and still to pack" },
  "11": { slug: "installation", set: "page", title: "Installation", shows: "installation followed window by window" },
  "12": { slug: "handover", set: "page", title: "Handover", shows: "a signed final handover with its certificate" },
};

const picture = (name: string): Picture => {
  const file = (w: number) => `/screens/${name}-${w}.webp`;
  return { src: file(1280), srcSet: SCREEN_WIDTHS.map((w) => `${file(w)} ${w}w`).join(", ") };
};

const screen = (slug: string, set: "usp" | "page", title: string, shows: string): StageScreen => ({
  ...picture(`${slug}-${set === "usp" ? "usp" : "close"}`),
  full: picture(`${slug}-${set}`),
  alt: `FEN1 ${title} screen: ${shows}, shown with demo data`,
});

export const STAGE_SCREENS: Record<string, StageScreen> = Object.fromEntries(
  Object.entries(screens).map(([step, { slug, set, title, shows }]) => [step, screen(slug, set, title, shows)])
);
