import { SARVAIKA } from "@/data/homeContent";
import SarvaikaScreen from "./SarvaikaScreen";
import SectionHead from "./SectionHead";

/** Home, after "What is FEN1?": the AI assistant inside FEN1, in three steps, with its own screen beside them. */
export default function HomeSarvaika() {
  const { title, lede, steps } = SARVAIKA;
  return (
    <div id="sarvaika" className="page-sec page-sec-alt">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 sarv">
        <div>
          <SectionHead title={title}>{lede}</SectionHead>
          <ol className="sarv-steps">
            {steps.map((s) => (
              <li key={s.name}>
                <h3>{s.name}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
        <SarvaikaScreen />
      </div>
    </div>
  );
}
