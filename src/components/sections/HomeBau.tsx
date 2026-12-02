import Link from "next/link";
import { BAU } from "@/data/homeContent";

/**
 * Home, in the hero under its line of text: the BAU 2027 meeting and the way to book it. The video that goes with it
 * (components/BauBanner) sits beside it, see HomeSection.
 */
export default function HomeBau() {
  return (
    <div id="bau" className="hero-bau hero-seq" style={{ ["--hs" as string]: "300ms" }}>
      <h2 className="hero-bau-title">{BAU.title}</h2>
      <p className="sec-lede">{BAU.text}</p>
      <div className="hero-actions bau-actions">
        <Link href={BAU.cta.href} className="btn-outline btn-stone">
          {BAU.cta.label}
        </Link>
      </div>
    </div>
  );
}
