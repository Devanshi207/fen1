import KineticHeading from "@/components/KineticHeading";
import Link from "next/link";
import BauBannerImage from "@/components/BauBannerImage";
import BauTicker from "@/components/BauTicker";
import { HERO } from "@/data/homeContent";
import { STAGE_SCREENS } from "@/data/stageScreens";
import HomeBau from "./HomeBau";
import HomeClients from "./HomeClients";
import HomeCompare from "./HomeCompare";
import HomeIndustries from "./HomeIndustries";
import HomeIntegrations from "./HomeIntegrations";
import HomeIntro from "./HomeIntro";
import HomeSarvaika from "./HomeSarvaika";

/**
 * The home page, in the order a visitor asks the questions: what it is (the hero, with the product on screen), the BAU line, where
 * to go for my kind of work, what FEN1 is, the AI assistant inside it, why it is different (the table), what it connects to, where
 * to meet us, and last, above the footer, the companies that work with us.
 */
export default function HomeSection() {
  const screen = STAGE_SCREENS["03"][0];
  return (
    <section id="home" data-section="home">
      <div id="intro" className="hero-bg relative overflow-hidden flex items-center pt-6 pb-12 lg:pt-8 lg:pb-14">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 hero-split hero-split-wide">
          <div className="max-w-3xl space-y-6 text-left" data-no-reveal>
            <KineticHeading text={"Every window, door and façade project\n~in one connected record"} className="text-3xl sm:text-4xl lg:text-[clamp(2rem,3vw,2.75rem)] text-ink tracking-tight leading-[1.08] [--k0:240ms]" />
            <p className="hero-seq text-[length:var(--fs-body)] text-muted max-w-xl leading-relaxed" style={{ ["--hs" as string]: "620ms" }}>
              {HERO.lede}
            </p>
            <div className="hero-seq hero-actions" style={{ ["--hs" as string]: "760ms" }}>
              <Link href={HERO.primary.href} className="inline-flex items-center justify-center rounded-lg bg-accent px-6 py-3 text-base font-medium text-on-accent">
                {HERO.primary.label}
              </Link>
            </div>
            <BauBannerImage />
          </div>
          <figure className="hero-screen hero-seq" style={{ ["--hs" as string]: "900ms" }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a small vector screen from the project's own folder */}
            <img src={screen.src} alt="A FEN1 screen for estimation, shown as a demo image." width={1200} height={750} decoding="async" />
            <p className="hero-screen-note">{HERO.screenNote}</p>
          </figure>
        </div>
      </div>

      <BauTicker />

      <HomeIndustries />
      <HomeIntro />
      <HomeSarvaika />
      <HomeCompare />
      <HomeIntegrations />
      <HomeBau />
      <HomeClients />
    </section>
  );
}
