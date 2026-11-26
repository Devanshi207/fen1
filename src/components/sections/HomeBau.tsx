import Link from "next/link";
import BauBanner from "@/components/BauBanner";
import { BAU } from "@/data/homeContent";

/** Home: the BAU 2027 meeting. The video that used to open the page now sits here, with the way to book a meeting. */
export default function HomeBau() {
  return (
    <div id="bau" className="page-sec">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 hero-split">
        <div className="sec-head">
          <h2 className="sec-title">{BAU.title}</h2>
          <p className="sec-lede">{BAU.text}</p>
          <div className="hero-actions bau-actions">
            <Link href={BAU.cta.href} className="inline-flex items-center justify-center rounded-lg bg-accent px-6 py-3 text-base font-medium text-on-accent">
              {BAU.cta.label}
            </Link>
            <Link href={BAU.second.href} className="btn-outline">
              {BAU.second.label}
            </Link>
          </div>
        </div>
        <BauBanner />
      </div>
    </div>
  );
}
