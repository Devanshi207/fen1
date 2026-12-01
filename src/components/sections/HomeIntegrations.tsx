import { INTEGRATIONS, NAMED_INTEGRATIONS } from "@/data/homeContent";
import SectionHead from "./SectionHead";

/** Home: what FEN1 does with the machines, phones and people around the project. Named makers appear only once they are listed in data. */
export default function HomeIntegrations() {
  return (
    <div id="integrations" className="page-sec">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHead title={INTEGRATIONS.title}>{INTEGRATIONS.lede}</SectionHead>
        <ul className="int-grid">
          {INTEGRATIONS.items.map((i) => (
            <li key={i.name}>
              <h3 className="int-name">{i.name}</h3>
              <p className="int-text">{i.text}</p>
            </li>
          ))}
        </ul>
        {NAMED_INTEGRATIONS.length > 0 && (
          <div className="int-named">
            <p className="sol-label tech">Works with</p>
            <ul>
              {NAMED_INTEGRATIONS.map((n) => (
                <li key={n.name}>
                  <strong>{n.name}</strong>
                  <span>{n.kind}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="int-ask">
          <strong>{INTEGRATIONS.askLine}</strong>
        </p>
      </div>
    </div>
  );
}
