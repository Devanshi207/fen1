import { FAQ } from "@/data/faqContent";
import SectionHead from "./SectionHead";

/** Contact page, under the form: the FAQ, each a native disclosure (works without JavaScript and with a keyboard). */
export default function Faq() {
  return (
    <div id="faq" className="page-sec">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHead title="FAQ">Short answers to what people ask before they book a demo.</SectionHead>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.q} className="faq-item">
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
