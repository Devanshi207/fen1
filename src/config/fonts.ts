import localFont from "next/font/local";

/**
 * ===================================================================================================================
 *  FONTS: THE ONE FILE TO EDIT
 * ===================================================================================================================
 *  Everything about type is here and nowhere else. Change a value, save, and every page, the header, the footer, the admin
 *  area and the forms follow.
 *
 *    1. TYPEFACES   the font files the site can use (add a new font here)
 *    2. ROLES       which typeface is used for headings, for body text and for small labels
 *    3. PLACES      which role each part of the site uses (menu, buttons, numbers, the question options)
 *    4. SIZES       the four sizes of the whole site, the weights, the letter spacing and the base size
 *
 *  Example: to set all the body text in IBM Plex Sans, change `body: "century"` to `body: "plex"` in ROLES. To make the question
 *  options use the heading typeface, change `options: "body"` to `options: "headings"` in PLACES.
 *
 *  How it works: this file becomes CSS variables and a few rules (see src/config/theme.ts) that are written at the top of every
 *  page; the rest of the site's CSS only reads them. (The colours, corners and shadows are in src/config/theme.config.ts.)
 * ===================================================================================================================
 */

/* ------------------------------------------------------------------------------------------------------------------
   1. TYPEFACES. All are served from the project's own files, so a build never downloads a font, and a font is only
   downloaded when a page actually uses it. To add one: put the font file in the project, add a block like the ones below, add its
   id to FontId and its CSS stack to STACKS, then use the id in ROLES. next/font needs these calls written out in full: they
   cannot be built from a list.
   ------------------------------------------------------------------------------------------------------------------ */

// The FEN1 wordmark typeface (made from the wordmark; the source is in /fonts). It has one weight, so it is declared for every
// weight: the browser then never fakes a bold.
export const fen1 = localFont({
  src: "../fonts/FEN1-Display.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-fen1",
  display: "swap",
  preload: false, // set to true for whichever registered typeface a role uses, so it is ready at the first paint
});

export const plex = localFont({
  src: [
    { path: "../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-plex",
  display: "swap",
  preload: false,
});

export const inter = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
  preload: false, // set to true for whichever registered typeface a role uses, so it is ready at the first paint
});

/** The names you can use in ROLES below. */
/**
 * Typefaces that are NOT files in the project but fonts a visitor's computer already has (Windows and Office fonts here). They cost
 * nothing to load, but they only show on devices that have them: anyone else sees the next font in the stack, so each stack ends with
 * the closest common alternatives. To use one, add its id to FontId and its stack to STACKS below.
 */
export type FontId = "fen1" | "plex" | "inter" | "system" | "bookAntiqua" | "century" | "bookman";

/** The CSS font stack of each typeface. The last entries are what shows for a character the typeface does not have. */
const STACKS: Record<FontId, string> = {
  fen1: 'var(--font-fen1), "FEN1 Display", var(--font-inter), system-ui, sans-serif',
  plex: 'var(--font-plex), "IBM Plex Sans", system-ui, sans-serif',
  inter: 'var(--font-inter), "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  system: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  // system fonts (not bundled): the closest alternatives follow, then the general serif
  bookAntiqua: '"Book Antiqua", "Palatino Linotype", Palatino, "URW Palladio L", "P052", Georgia, serif',
  century: 'Century, "Century Schoolbook", "New Century Schoolbook", "TeX Gyre Schola", "C059", Georgia, serif',
  bookman: '"Bookman Old Style", Bookman, "URW Bookman", "URW Bookman L", "Bitstream Charter", Georgia, serif',
};

/** Put on <html>: it declares the CSS variables --font-fen1, --font-plex and --font-inter. */
export const fontVariables = `${fen1.variable} ${plex.variable} ${inter.variable}`;

/* ------------------------------------------------------------------------------------------------------------------
   2 to 4. THE SETTINGS: this is the part you edit.
   ------------------------------------------------------------------------------------------------------------------ */

type Role = "headings" | "body" | "labels";

interface FontConfig {
  /** 2. ROLES: the typeface for each role. "fen1", "plex", "inter" or "system". */
  roles: {
    /** all headings (h1 to h6), card titles and step names */
    headings: FontId;
    /** paragraphs, tables and forms */
    body: FontId;
    /** small labels and captions */
    labels: FontId;
  };
  /** 3. PLACES: the role each part uses. "headings", "body" or "labels". */
  places: {
    /** the header links, the full-screen menu and the menu sheet on phones */
    navigation: Role;
    /** the action buttons (Book a slot, Next, Apply and the like) */
    buttons: Role;
    /** step numbers and counts */
    numbers: Role;
    /** the answers to the questions on the Contact and Book pages (the title and the line under it) */
    options: Role;
  };
  /** 4. SIZES: the one type scale of the whole site. Any CSS length works, e.g. "1.125rem". */
  sizes: {
    /** headings of sections and panels */
    heading: string;
    /** titles of cards, steps and list groups */
    subheading: string;
    /** paragraphs, table cells and descriptions */
    body: string;
    /** small labels, numbers and captions */
    small: string;
  };
  weights: {
    /** 400 is the only weight the FEN1 typeface has; IBM Plex and Inter also offer 500, 600 and 700 */
    headings: number;
    body: number;
  };
  /** space between letters in headings, e.g. "0.01em" (wider) or "-0.02em" (tighter) */
  headingTracking: string;
  /** "none" or "uppercase" */
  headingTransform: "none" | "uppercase";
  /** the root font size in pixels: everything on the site scales with it (type, spacing and widths) */
  baseSize: number;
  /** on screens wider than 1280px the whole page grows in step with the screen; false keeps it fixed */
  scaleOnLargeScreens: boolean;
}

export const fontConfig: FontConfig = {
  // 2. ROLES
  roles: {
    headings: "bookAntiqua",
    body: "century",
    labels: "bookman",
  },

  // 3. PLACES
  places: {
    navigation: "headings",
    buttons: "headings",
    numbers: "headings",
    options: "body",
  },

  // 4. SIZES
  sizes: {
    heading: "clamp(1.75rem, 3.2vw, 2.5rem)",
    subheading: "1.25rem",
    body: "1rem",
    small: "0.8125rem",
  },
  weights: { headings: 400, body: 400 },
  headingTracking: "0.01em",
  headingTransform: "none",
  baseSize: 16,
  scaleOnLargeScreens: true,
};

/* ------------------------------------------------------------------------------------------------------------------
   From here down is the machinery that turns the settings into CSS. You do not need to edit it.
   ------------------------------------------------------------------------------------------------------------------ */

const ROLE_VAR: Record<Role, string> = { headings: "var(--font-display)", body: "var(--font-sans)", labels: "var(--font-tech)" };

/** Which parts of the page each place covers. */
const PLACE_SELECTORS: Record<keyof FontConfig["places"], string> = {
  navigation: "header, .menu-overlay, .nav-link, .menu-link-text, .msheet",
  // real action buttons only (not every <button>: cards, calendar days and footer links that happen to be buttons keep the body font)
  buttons: '.wiz-next, .wiz-back, .role-apply, .role-toggle, .qr-link, .adm-btn, .btn-outline, a[class~="rounded-lg"], a[class~="rounded-full"]',
  numbers: ".tech.about-n, .tech.sol-tab-num, .tech.train-n, .tech.wf2-node, .wf-m-count, .wf2-node",
  options: ".wiz-opt, .wiz-opt-title, .wiz-opt-hint",
};

/** The CSS variables for :root (the theme file puts these inside its :root block). */
export function fontCssVars(): string[] {
  const c = fontConfig;
  return [
    `--font-sans:${STACKS[c.roles.body]}`,
    `--font-display:${STACKS[c.roles.headings]}`,
    `--font-tech:${STACKS[c.roles.labels]}`,
    `--fs-h2:${c.sizes.heading}`,
    `--fs-h3:${c.sizes.subheading}`,
    `--fs-body:${c.sizes.body}`,
    `--fs-small:${c.sizes.small}`,
    `--heading-weight:${c.weights.headings}`,
    `--body-weight:${c.weights.body}`,
    `--heading-tracking:${c.headingTracking}`,
    `--heading-transform:${c.headingTransform}`,
    `--base-size:${c.baseSize}px`,
  ];
}

/** The rules that apply each place's role, and the base size. */
export function fontCss(): string {
  // every number as tall as the capitals, so "FEN1" reads as one word: some typefaces (Georgia among them) draw small figures
  // unless asked not to. The second line holds where a part of the page asks for its own kind of figures, such as equal widths.
  let css = 'html{font-variant-numeric:lining-nums;font-feature-settings:"lnum" 1}';
  if (!fontConfig.scaleOnLargeScreens) css += "html{font-size:var(--base-size) !important}";
  for (const place of Object.keys(PLACE_SELECTORS) as (keyof FontConfig["places"])[]) {
    css += `${PLACE_SELECTORS[place]}{font-family:${ROLE_VAR[fontConfig.places[place]]}}`;
  }
  return css;
}
