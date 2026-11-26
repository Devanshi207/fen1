import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { INDUSTRY_SOLUTIONS } from "@/data/solutions";
import { INDUSTRIES_HEAD } from "@/data/homeContent";
import SectionHead from "./SectionHead";

/** Home, under the BAU line: one card for each part of the trade, each going to its own tab on the Solutions page. */
export default function HomeIndustries() {
  return (
    <div id="industries" className="page-sec page-sec-alt">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHead title={INDUSTRIES_HEAD.title}>{INDUSTRIES_HEAD.lede}</SectionHead>
        <ul className="ind-grid">
          {INDUSTRY_SOLUTIONS.map((s) => (
            <li key={s.id}>
              <Link href={`/solutions#${s.id}`} className="ind-card">
                <span className="tech about-n">{s.number}</span>
                <strong className="ind-title">{s.title}</strong>
                {s.parts && <span className="ind-parts">{s.parts}</span>}
                <span className="ind-text">{s.subtitle}</span>
                <span className="ind-go" aria-hidden="true">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
