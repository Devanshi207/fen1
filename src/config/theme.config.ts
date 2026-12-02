/**
 * ===================================================================================================================
 *  FEN1 SITE LOOK: COLOURS, SHAPE AND EXTRA CSS
 * ===================================================================================================================
 *  Change a value here, save, and the whole website (every page, the header, the footer, the admin area and the emails)
 *  follows. Nothing else needs to be touched.
 *
 *    1. activeTheme   which colour set is used
 *    2. themes        the colour sets (add your own by copying "light")
 *    3. shape         corner radius and shadows
 *    4. customCss     any extra CSS you want, written as normal CSS
 *
 *  FONTS ARE NOT HERE: every font setting (the typefaces, which one is used where, the sizes, the weights) is in the one file
 *  src/config/fonts.ts.
 *
 *  How it works: this file is turned into CSS variables (src/config/theme.ts) that are put at the top of every page, so the
 *  rest of the site's CSS and class names only ever read those variables. If a colour on the site does not change when you
 *  edit it here, that is a bug: tell the developer which one.
 *
 *  Colours can be any CSS colour: "#000000", "rgb(0 0 0)", "hsl(0 0% 0%)".
 * ===================================================================================================================
 */

export interface ThemeColors {
  /** "light" or "dark": tells the browser how to draw scrollbars and form controls */
  scheme: "light" | "dark";

  // Backgrounds
  /** the page behind everything */
  bg: string;
  /** the second background that alternates with the page (bands, table headers) */
  surface: string;
  /** cards, dialogs, form fields */
  card: string;
  /** the footer */
  footerBg: string;
  /** the top bar: keep it the same as the logo's own background (white), so the logo sits in it without a box around it */
  headerBg: string;

  // Logo
  /** the logo's yellow: the line under the current page, the border of the Menu button and the top of the footer. The logo
   *  picture itself is public/brand/fen1-logo.svg */
  brand: string;

  // Text
  /** headings and main text */
  ink: string;
  /** paragraphs and descriptions */
  muted: string;
  /** the quietest text (hints, small print) */
  subtle: string;

  // Accent (yellow, from the logo)
  /** buttons, the active step and borders: the logo's own yellow */
  accent: string;
  /** links and small labels. Yellow words cannot be read on white, so this is the black of the logo's name */
  accentText: string;
  /** selection, small marks and the progress line */
  accentMark: string;
  /** hover state of buttons */
  accentStrong: string;
  /** a very light tint of the accent (selected rows, soft badges) */
  accentSoft: string;
  /** text and icons on top of the accent */
  onAccent: string;

  // Textured grey (the end of the BAU video, and the button beside it)
  /** the grey itself; the grain on it is the picture public/brand/fen1-grey-texture.webp */
  stone: string;
  /** words on the grey */
  onStone: string;

  // Lines
  /** hairline borders inside cards and tables. Leave as is to follow the text colour automatically */
  line: string;
  /** stronger borders (inputs, dividers) */
  lineStrong: string;
  /** the soft border used on the header, footer and menu button */
  lineSoft: string;

  // Status
  danger: string;
  dangerSoft: string;
  dangerLine: string;
  ok: string;
  green: string;
  amber: string;

  // Special
  /** the dark veil behind pop-up windows */
  overlay: string;
  /** the QR code: its dark squares and its background (keep a strong contrast so phones can scan it) */
  qrDark: string;
  qrLight: string;
  /** a CSS filter put on the logo image. "none" for a dark logo on a light page; "invert(1)" turns it white for a dark page */
  logoFilter: string;
}

export interface ThemeConfig {
  activeTheme: string;
  themes: Record<string, ThemeColors>;
  shape: {
    /** corner radius of small, medium and large rounded boxes, and of buttons */
    radiusSmall: string;
    radiusMedium: string;
    radiusLarge: string;
    radiusButton: string;
    /** soft shadow on cards and the lifted shadow when hovering; "none" removes them */
    shadowSoft: string;
    shadowLift: string;
  };
  /** colours used in emails, which must stay dark text on white whatever the website theme is */
  email: { text: string; muted: string };
  /** extra CSS, added last, so it wins over everything above. Plain CSS, for example: ".hero-bg { background: #f8f7f3; }" */
  customCss: string;
}

export const themeConfig: ThemeConfig = {
  // ---------------------------------------------------------------------------------------------------------------
  // 1. Which theme is on. Use a name from "themes" below.
  // ---------------------------------------------------------------------------------------------------------------
  activeTheme: "light",

  // ---------------------------------------------------------------------------------------------------------------
  // 2. The colour sets. To make another one, copy the whole "light" block, give it a new name, change the colours and set
  //    activeTheme to that name. (A dark theme also needs scheme: "dark" and logoFilter: "invert(1)".)
  // ---------------------------------------------------------------------------------------------------------------
  themes: {
    light: {
      scheme: "light",

      bg: "#ffffff",
      surface: "#f8f7f3",
      card: "#ffffff",
      footerBg: "#f7f6f1",
      headerBg: "#ffffff",

      brand: "#fec315",

      ink: "#171410",
      muted: "#57534a",
      subtle: "#6f6a5f",

      accent: "#fec315",
      accentText: "#171410",
      accentMark: "#fec315",
      accentStrong: "#e5ab00",
      accentSoft: "#fff4cc",
      onAccent: "#171410",

      stone: "#38383a",
      onStone: "#ffffff",

      line: "color-mix(in srgb, var(--ink) 10%, transparent)",
      lineStrong: "color-mix(in srgb, var(--ink) 18%, transparent)",
      lineSoft: "#ece9df",

      danger: "#a85e55",
      dangerSoft: "#fbeae8",
      dangerLine: "#e8b9b4",
      ok: "#1e7f52",
      green: "#27a66b",
      amber: "#f2a23a",

      overlay: "color-mix(in srgb, var(--ink) 55%, transparent)",
      qrDark: "#000000",
      qrLight: "#ffffff",
      logoFilter: "none",
    },
  },

  // ---------------------------------------------------------------------------------------------------------------
  // 3. Shape
  // ---------------------------------------------------------------------------------------------------------------
  shape: {
    radiusSmall: "6px",
    radiusMedium: "8px",
    radiusLarge: "10px",
    radiusButton: "0.375rem",
    shadowSoft: "0 1px 2px color-mix(in srgb, var(--ink) 5%, transparent), 0 12px 28px -20px color-mix(in srgb, var(--ink) 18%, transparent)",
    shadowLift: "0 1px 2px color-mix(in srgb, var(--ink) 6%, transparent), 0 20px 40px -22px color-mix(in srgb, var(--ink) 24%, transparent)",
  },

  email: { text: "#171410", muted: "#57534a" },

  // ---------------------------------------------------------------------------------------------------------------
  // 4. Your own CSS (optional). It is added after everything else.
  // ---------------------------------------------------------------------------------------------------------------
  customCss: ``,
};
