/**
 * A small drawing for each industry, made for the Solutions page only (no other page uses it). It is inline vector art that reads the
 * theme colours (see src/config/theme.config.ts), so it changes with the site's colours and stays sharp at any size.
 *   windows-doors  a window and a door in elevation, with the mitred corners of the profiles and dimension lines
 *   glass-railing  a staircase balustrade: glass panels stepping up beside the treads, posts and a sloping handrail
 *   curtain-wall   a tower going up: glazed lower floors, bare frame above, and a crane lifting the next unit into place
 */
const INK = "var(--ink)";
const GLASS = "var(--accent-soft)";
const CARD = "var(--card)";
const ACCENT = "var(--accent)";
const LINE = "var(--line-strong)";

function WindowsDoors() {
  return (
    <>
      <line x1="14" y1="152" x2="306" y2="152" stroke={LINE} strokeWidth="2" />
      {/* window: frame, glass, the mitred corners and the centre mullion */}
      <rect x="34" y="34" width="118" height="118" fill={CARD} stroke={INK} strokeWidth="3" />
      <rect x="44" y="44" width="98" height="98" fill={GLASS} stroke={INK} strokeWidth="1.5" />
      <path d="M34 34L44 44M152 34L142 44M34 152L44 142M152 152L142 142" stroke={INK} strokeWidth="1.5" />
      <rect x="89" y="44" width="8" height="98" fill={CARD} stroke={INK} strokeWidth="1.5" />
      <rect x="101" y="86" width="3" height="16" rx="1.5" fill={ACCENT} />
      <path d="M54 128L74 58M64 132L80 90" stroke={CARD} strokeWidth="3" strokeLinecap="round" opacity="0.85" />
      {/* door */}
      <rect x="188" y="22" width="84" height="130" fill={CARD} stroke={INK} strokeWidth="3" />
      <rect x="198" y="32" width="64" height="60" fill={GLASS} stroke={INK} strokeWidth="1.5" />
      <rect x="198" y="102" width="64" height="40" fill="none" stroke={INK} strokeWidth="1.5" />
      <circle cx="256" cy="97" r="3.5" fill={ACCENT} />
      {/* dimension lines */}
      <path d="M34 165H152M34 160V170M152 160V170" fill="none" stroke={ACCENT} strokeWidth="1.5" />
      <path d="M288 22V152M283 22H293M283 152H293" fill="none" stroke={ACCENT} strokeWidth="1.5" />
    </>
  );
}

function GlassRailing() {
  // a staircase run: seven treads, the glass panels stepping up beside them, posts at each panel and a sloping handrail
  const x0 = 36;
  const run = 38;
  const rise = 11;
  const steps = 7;
  const slope = rise / run;
  const treadTop = (i: number) => 150 - rise * (i + 1);
  let stair = `M${x0} 150`;
  for (let i = 0; i < steps; i++) stair += `V${treadTop(i)}H${x0 + run * (i + 1)}`;
  stair += `V150Z`;
  const rail = (x: number) => 150 - rise - 50 - (x - x0) * slope; // the handrail's height above a given x
  const base = (x: number) => 150 - rise - 5 - (x - x0) * slope; // just above the nosings
  const posts = [52, 128, 204, 280];
  return (
    <>
      <path d={stair} fill={LINE} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <line x1="14" y1="150" x2="306" y2="150" stroke={INK} strokeWidth="2" />
      {/* the glass between the posts, with its edge clamps */}
      {posts.slice(0, -1).map((a, i) => {
        const bx = posts[i + 1];
        const pts = `${a + 5},${rail(a + 5) + 9} ${bx - 5},${rail(bx - 5) + 9} ${bx - 5},${base(bx - 5)} ${a + 5},${base(a + 5)}`;
        return (
          <g key={a}>
            <polygon points={pts} fill={GLASS} stroke={ACCENT} strokeWidth="1.5" />
            <path d={`M${a + 16} ${base(a + 16) - 4}L${a + 34} ${rail(a + 34) + 16}M${a + 26} ${base(a + 26) - 4}L${a + 38} ${rail(a + 38) + 30}`} stroke={CARD} strokeWidth="3" strokeLinecap="round" opacity="0.85" />
            {[a + 7, bx - 9].map((cx) => (
              <rect key={cx} x={cx} y={rail(cx) + 14} width="4" height="6" fill={ACCENT} />
            ))}
          </g>
        );
      })}
      {/* posts and the sloping handrail */}
      {posts.map((x) => (
        <line key={x} x1={x} y1={rail(x)} x2={x} y2={treadTop(Math.min(steps - 1, Math.floor((x - x0) / run)))} stroke={INK} strokeWidth="6" />
      ))}
      <line x1={posts[0] - 6} y1={rail(posts[0] - 6)} x2={posts[posts.length - 1] + 6} y2={rail(posts[posts.length - 1] + 6)} stroke={INK} strokeWidth="7" strokeLinecap="round" />
    </>
  );
}

function CurtainWall() {
  // a tower going up: the lower floors already glazed, the upper floors still bare frame, and a crane lifting the next unit
  const x0 = 150;
  const y0 = 40;
  const cw = 30;
  const rh = 30;
  const cols = 4;
  const rows = 4;
  const glazedFrom = 2; // rows 2 and 3 are done
  const unit = { c: 2, r: 1 };
  return (
    <>
      <line x1="14" y1={y0 + rh * rows} x2="306" y2={y0 + rh * rows} stroke={INK} strokeWidth="2" />
      {/* the tower: the structure (slab edges and mullions) and the glass in the floors that are finished */}
      <rect x={x0} y={y0} width={cw * cols} height={rh * rows} fill={CARD} stroke={INK} strokeWidth="3" />
      {Array.from({ length: rows - glazedFrom }).flatMap((_, k) =>
        Array.from({ length: cols }).map((__, c) => (
          <g key={`${c}-${k}`}>
            <rect x={x0 + c * cw + 2} y={y0 + (glazedFrom + k) * rh + 2} width={cw - 4} height={rh - 4} fill={GLASS} />
            <path d={`M${x0 + c * cw + 7} ${y0 + (glazedFrom + k + 1) * rh - 7}L${x0 + c * cw + 17} ${y0 + (glazedFrom + k) * rh + 7}`} stroke={CARD} strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />
          </g>
        ))
      )}
      {Array.from({ length: cols - 1 }).map((_, i) => (
        <line key={`v${i}`} x1={x0 + (i + 1) * cw} y1={y0} x2={x0 + (i + 1) * cw} y2={y0 + rh * rows} stroke={INK} strokeWidth="2" />
      ))}
      {Array.from({ length: rows - 1 }).map((_, i) => (
        <line key={`h${i}`} x1={x0} y1={y0 + (i + 1) * rh} x2={x0 + cw * cols} y2={y0 + (i + 1) * rh} stroke={INK} strokeWidth="2" />
      ))}
      {/* the crane: mast, bracing and jib, with the unit hanging from the hook */}
      <rect x="74" y="22" width="8" height="138" fill={CARD} stroke={INK} strokeWidth="2" />
      <path d="M74 160L82 138L74 116L82 94L74 72L82 50L74 28L82 22" fill="none" stroke={INK} strokeWidth="1.2" />
      <rect x="44" y="16" width="176" height="6" fill={INK} />
      <rect x="44" y="22" width="14" height="10" fill={LINE} stroke={INK} strokeWidth="1.5" />
      <path d="M78 16L78 7L150 16M78 7L56 16" fill="none" stroke={INK} strokeWidth="1.2" />
      <line x1="222" y1="22" x2="222" y2="30" stroke={ACCENT} strokeWidth="1.5" />
      <rect x={x0 + unit.c * cw + 2} y={y0 + unit.r * rh - 12} width={cw - 4} height={rh - 4} fill={GLASS} stroke={ACCENT} strokeWidth="2" />
      <path d={`M222 30L${x0 + unit.c * cw + 4} ${y0 + unit.r * rh - 12}M222 30L${x0 + unit.c * cw + cw - 4} ${y0 + unit.r * rh - 12}`} fill="none" stroke={ACCENT} strokeWidth="1.5" />
      {/* units waiting on the ground, in the order they will go up */}
      {[0, 1, 2].map((i) => (
        <rect key={i} x={282} y={y0 + rh * rows - 12 - i * 12} width="24" height="10" fill={GLASS} stroke={INK} strokeWidth="1.5" />
      ))}
    </>
  );
}

const ART: Record<string, { draw: () => React.ReactNode; label: string }> = {
  "windows-doors": { draw: WindowsDoors, label: "Drawing of a window with mitred corners and a door, with their dimension lines." },
  "glass-railing": { draw: GlassRailing, label: "Drawing of a glass balustrade on a staircase: posts, glass panels stepping up beside the treads, and a sloping handrail." },
  "curtain-wall": { draw: CurtainWall, label: "Drawing of a tower under construction: the lower floors glazed, a crane lifting the next curtain wall unit into place." },
};

export function hasArt(id: string) {
  return id in ART;
}

export default function SolutionArt({ id }: { id: string }) {
  const art = ART[id];
  if (!art) return null;
  return (
    <svg viewBox="0 0 320 180" role="img" aria-label={art.label} preserveAspectRatio="xMidYMid meet">
      <rect width="320" height="180" fill="var(--surface)" />
      {art.draw()}
    </svg>
  );
}
