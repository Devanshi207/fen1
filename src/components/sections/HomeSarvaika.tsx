import { FileText } from "lucide-react";
import { SARVAIKA } from "@/data/homeContent";
import SectionHead from "./SectionHead";

/** Home, after "What is FEN1?": the AI assistant inside the ERP, in three steps, with an example conversation beside them. */
export default function HomeSarvaika() {
  const { title, lede, steps, example } = SARVAIKA;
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
        <div className="sarv-demo">
          <div className="sarv-chat">
            <p className="sarv-name">Sarvaika</p>
            <p className="sarv-file">
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
              {example.file}
            </p>
            <p className="sarv-you">{example.ask}</p>
            <p className="sarv-bot">{example.reply}</p>
            <p className="sarv-result">
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
              {example.result}
            </p>
          </div>
          <p className="sarv-note">{example.note}</p>
        </div>
      </div>
    </div>
  );
}
