import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/** Every source file the site's styling can live in. */
function sources(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) sources(path, out);
    else if (/\.(tsx?|css|svg)$/.test(name)) out.push(path);
  }
  return out;
}

const ALL_FILES = sources("src").map((path) => ({ path, text: readFileSync(path, "utf8") }));
/** src/config/theme.config.ts is the one place colours are written (and meant to be edited), so the checks on the rest of the code skip it. */
const FILES = ALL_FILES.filter(({ path }) => !/src[\/]config[\/]theme\.config\.ts$/.test(path));
const CONFIG = readFileSync(join("src", "config", "theme.config.ts"), "utf8");

/** The light palette: white and warm near-whites, near-black text, the logo's yellow as the one accent, and the status colours. */
const ALLOWED = new Set(
  [
    "FFFFFF", "F8F7F3", "F7F6F1", "FFF4CC", "ECE9DF", // page, warm near-whites, the soft tint and border
    "171410", "57534A", "6F6A5F", // text
    "FEC315", "E5AB00", // the logo's own yellow and its hover step
    "38383A", // the textured grey
    "000000", // the QR code and alpha masks
    "27A66B", "1E7F52", // green (and its readable text tone)
    "F2A23A", "9A6511", // amber (and its readable text tone)
    "A85E55", "FBEAE8", "E8B9B4", // error
  ].map((h) => h.toUpperCase())
);

describe("light theme with one accent", () => {
  it("keeps every colour in the one config file: no hex colour is written anywhere else", () => {
    const found: string[] = [];
    for (const { path, text } of FILES) {
      if (/\.(tsx?|css)$/.test(path) && !/src[\/]config[\/]/.test(path)) {
        for (const m of text.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})/g)) {
          // #000 is allowed for masks only
          if (m[0] !== "#000") found.push(`${path}: ${m[0]}`);
        }
      }
    }
    expect(found).toEqual([]);
  });

  it("only uses colours from the palette (no leftover blue, copper or beige)", () => {
    const stray: string[] = [];
    for (const { path, text } of FILES) {
      for (const m of text.matchAll(/#([0-9A-Fa-f]{6})\b/g)) {
        if (!ALLOWED.has(m[1].toUpperCase())) stray.push(`${path}: #${m[1]}`);
      }
    }
    expect(stray).toEqual([]);
  });

  it("uses the logo's yellow as the accent with dark words on it, and no blue is left in the theme config", () => {
    const css = CONFIG.toLowerCase();
    expect(css).toMatch(/accent: "#fec315"/);
    expect(css).toMatch(/accenttext: "#171410"/);
    expect(css).toMatch(/onaccent: "#171410"/);
    expect(css).toMatch(/accentmark: "#fec315"/);
    for (const hex of ["#27a66b", "#f2a23a", "#f8f7f3", "#fff4cc"]) expect(css).toContain(hex);
    for (const [, h] of css.matchAll(/#([0-9a-f]{6})\b/g)) {
      const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
      // (two steps of blue is still a neutral grey: the textured grey, #38383a, is one)
      expect(b - Math.max(r, g), `#${h} is blue`).toBeLessThanOrEqual(2);
    }
  });

  it("never uses a dark background, dark mode, glass or glow", () => {
    const found: string[] = [];
    for (const { path, text } of FILES) {
      if (/prefers-color-scheme/.test(text)) found.push(`${path}: prefers-color-scheme`);
      if (/\bdark:/.test(text)) found.push(`${path}: dark: variant`);
      // (the workflow screens blur while another one is pointed at: that single rule is checked in roadmap.test)
      if (/backdrop-blur|backdrop-filter:\s*blur|mix-blend-mode/.test(text)) found.push(`${path}: glass or blend`);
      if (/(^|[^-])filter:\s*blur/.test(text.replace(/\.wf3-shots:has\(\.wf3-shot:hover\) \.wf3-shot \{[^}]*\}/g, ""))) found.push(`${path}: blur`);
      if (/text-shadow|drop-shadow|feGaussianBlur/.test(text)) found.push(`${path}: glow`);
      // the slate used for text must never be a background
      if (/bg-\[#1E2B45\]|background(-color)?:\s*(#1e2b45|var\(--ink\))/i.test(text)) found.push(`${path}: dark background`);
    }
    expect(found).toEqual([]);
  });

  it("uses no hue gradients at all: no gradient tokens, no gradient text, no radial or conic gradients", () => {
    const found: string[] = [];
    for (const { path, text } of FILES) {
      if (/radial-gradient|conic-gradient/.test(text)) found.push(`${path}: radial or conic gradient`);
      if (/--grad-/.test(text)) found.push(`${path}: gradient token`);
      if (/background-clip:\s*text/.test(text)) found.push(`${path}: gradient text`);
      for (const m of text.matchAll(/linear-gradient\([^;{}]*/g)) {
        // a gradient may only be a neutral mask (grid lines fading out) or one colour twice, used to draw a solid line:
        // no hex colours, and never two different colour tokens
        const tokens = new Set(m[0].match(/var\(--[\w-]+\)/g) ?? []);
        if (/#[0-9A-Fa-f]{6}\b/.test(m[0]) || tokens.size > 1) found.push(`${path}: ${m[0].slice(0, 50)}`);
      }
      for (const m of text.matchAll(/(?:from|via|to)-\[#([0-9A-Fa-f]{6})\]/g)) found.push(`${path}: ${m[0]}`);
    }
    expect(found).toEqual([]);
  });

  it("keeps labels in sentence case and weights at 400 to 500: no uppercase labels, no heavy weights", () => {
    const found: string[] = [];
    for (const { path, text } of FILES) {
      if (!/\.(css|tsx)$/.test(path) || /admin/.test(path)) continue;
      const code = text.replace(/\/\*[\s\S]*?\*\//g, "");
      if (/text-transform:\s*uppercase|\buppercase\b/.test(code)) found.push(`${path}: uppercase`);
      if (/font-weight:\s*(600|700|800|900)/.test(code)) found.push(`${path}: heavy weight`);
    }
    expect(found).toEqual([]);
  });

  it("keeps the approved fonts, all served from the project's own files", () => {
    const fonts = readFileSync(join("src", "config", "fonts.ts"), "utf8");
    // the FEN1 typeface, plus the two earlier families, so a build never has to download a font
    expect(fonts).toMatch(/FEN1-Display\.woff2/);
    expect(fonts).toMatch(/ibm-plex-sans-latin-400-normal/);
    expect(fonts).toMatch(/inter-latin-wght-normal/);
    for (const { path, text } of ALL_FILES) {
      expect(text, path).not.toMatch(/next\/font\/google/);
      expect(text, path).not.toMatch(/IBM_Plex_Mono/); // no typewriter font: labels use the label font
    }
  });

  it("draws every number as tall as the capitals, so the 1 in FEN1 is never small", () => {
    // read as text: the font file itself needs the Next.js build to run
    const fonts = readFileSync(join("src", "config", "fonts.ts"), "utf8");
    expect(fonts).toContain(`'html{font-variant-numeric:lining-nums;font-feature-settings:"lnum" 1}'`);
    for (const { path, text } of ALL_FILES) expect(text, path).not.toMatch(/oldstyle-nums|"onum"/);
    // a rule of its own replaces the page's setting for everything inside it, so each one has to keep the full-height figures
    for (const { path, text } of ALL_FILES.filter((f) => f.path.endsWith(".css"))) {
      for (const [rule] of text.matchAll(/font-feature-settings:[^;}]*/g)) expect(rule, path).toContain('"lnum"');
    }
  });

  it("is driven by the config: the layout writes the theme, and the config names its fonts and an active theme", () => {
    const layout = readFileSync(join("src", "app", "layout.tsx"), "utf8");
    expect(layout).toMatch(/themeCss\(\)/);
    expect(layout).toMatch(/fontVariables/);
    expect(CONFIG).toMatch(/activeTheme:\s*"light"/);
    const fonts = readFileSync(join("src", "config", "fonts.ts"), "utf8");
    expect(fonts).toMatch(/headings:\s*"bookAntiqua"/);
    expect(CONFIG).not.toMatch(/fonts:\s*\{|headingWeight|FontId/); // fonts are not set in the theme file: they are all in fonts.ts
  });
});
