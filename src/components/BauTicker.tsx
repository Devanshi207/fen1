const ITEMS = ["See you at BAU 2027", "11 to 15 January 2027", "Messe München, Germany", "Hall B4, Stand 527", "Meet us there"];

/** How many times the details are written in each half of the line: enough that one half is always wider than the screen. */
const REPEATS = 4;
/** Seconds for the details to pass once, so the line keeps the same speed however often they are written. */
const SECONDS_EACH = 36;

/**
 * Home, under the hero: one line of the BAU 2027 details that runs across the page without stopping. It is two identical halves,
 * each wider than any screen, so the end of the line and the join never show; screen readers get the details once. It always runs: hovering or tapping it does not stop it.
 * data-no-reveal keeps the fade-in-on-scroll effect (MotionProvider) off it: that effect hid each detail until it had slid into
 * view, so the line seemed to run out and come back.
 */
export default function BauTicker() {
  return (
    <div className="bau-ticker" data-no-reveal role="group" aria-label="BAU 2027: 11 to 15 January 2027, Messe München, Germany, Hall B4, Stand 527">
      <div className="bau-track" aria-hidden="true" style={{ animationDuration: `${SECONDS_EACH * REPEATS}s` }}>
        {[0, 1].map((copy) => (
          <ul key={copy}>
            {Array.from({ length: REPEATS }, (_, round) => ITEMS.map((t) => <li key={`${round}-${t}`}>{t}</li>))}
          </ul>
        ))}
      </div>
    </div>
  );
}
