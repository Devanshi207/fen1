// Makes the screen pictures the site shows (public/screens/*.webp) from the masters in screens-source/ (*.svg and *.png).
// Run after changing a master:  node scripts/build-screens.mjs
// (or only some of them:        node scripts/build-screens.mjs crm-usp survey-usp)
//
// Why: each master is a large picture (a PNG capture, or a 7680px picture wrapped in an SVG with a logo drawn over it). A browser that shrinks it to a few hundred pixels does it in one rough
// step, so words and lines come out soft until you zoom in. Here every size is made properly, once, and the page picks the one
// that matches the screen.
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const FROM = "screens-source";
const TO = join("public", "screens");
/** Must match SCREEN_WIDTHS in src/data/stageScreens.ts. */
const WIDTHS = [400, 640, 960, 1280, 1920, 2560, 3840];
// The app's grey lettering turns pale once a whole window is shown a few hundred pixels wide, so the picture's mid-tones are
// darkened. White stays white, and the logos drawn over the picture keep their own colours.
const DARKEN = 1.35;
const TONE = Uint8Array.from({ length: 256 }, (_, i) => Math.round(255 * (i / 255) ** DARKEN));

mkdirSync(TO, { recursive: true });

const only = process.argv.slice(2);

/** The master's picture, and what it draws over it (only the SVG masters draw anything: the logo). */
function read(file) {
  if (file.endsWith(".png")) return { picture: readFileSync(join(FROM, file)) };
  const svg = readFileSync(join(FROM, file), "utf8");
  const [, width, height] = /<svg[^>]*\swidth="(\d+)" height="(\d+)"/.exec(svg);
  return {
    picture: Buffer.from(/<image [^>]*base64,([A-Za-z0-9+/=]+)/.exec(svg)[1], "base64"),
    over: { svg: Buffer.from(svg.replace(/<image [^>]*\/>/, "")), width: +width, height: +height },
  };
}

for (const file of readdirSync(FROM).filter((f) => /\.(svg|png)$/.test(f) && (!only.length || only.includes(f.slice(0, -4))))) {
  const { picture: master, over } = read(file);
  const base = await sharp(master).removeAlpha().toColourspace("srgb").raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < base.data.length; i++) base.data[i] = TONE[base.data[i]];
  let toned = sharp(base.data, { raw: base.info });
  if (over) toned = toned.composite([{ input: await sharp(over.svg, { limitInputPixels: false }).resize(over.width, over.height).png().toBuffer() }]);
  const full = await toned.png({ compressionLevel: 0 }).toBuffer();
  const name = file.slice(0, -4);
  for (const w of WIDTHS) {
    let picture = sharp(full).resize(w, null, { kernel: "lanczos3" });
    // a sharpen puts back the edge that any shrinking takes off small lettering
    if (w <= 1920) picture = picture.sharpen({ sigma: w <= 640 ? 0.6 : 0.7, m1: 1.2, m2: 2.5 });
    await picture.webp({ quality: w >= 3840 ? 86 : 90, smartSubsample: true, effort: 5 }).toFile(join(TO, `${name}-${w}.webp`));
  }
  console.log(name);
}
