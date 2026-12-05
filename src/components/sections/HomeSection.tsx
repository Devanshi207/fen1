import KineticHeading from "@/components/KineticHeading";
import BauBanner from "@/components/BauBanner";
import BauCountdown from "@/components/BauCountdown";
import BauTicker from "@/components/BauTicker";
import { COST, HERO, START_STEPS, WHY_CHOOSE } from "@/data/homeContent";
import HomeBau from "./HomeBau";
import HomeClients from "./HomeClients";
import HomeCompare from "./HomeCompare";
import HomeIndustries from "./HomeIndustries";
import HomeIntegrations from "./HomeIntegrations";
import HomeIntro from "./HomeIntro";
import HomePoints from "./HomePoints";
import HomeSarvaika from "./HomeSarvaika";
import Steps from "./Steps";

/**
 * The home page, in the order a buyer decides: what you gain and where to meet us (the hero, with the BAU 2027 video), the BAU
 * line, the problem (the table), what it costs to leave it, why FEN1, where to go for my kind of work, what FEN1 is, the AI
 * assistant inside it, what it connects to, how to get started, and last, above the footer, the companies that work with us.
 */
export default function HomeSection() {
  return (
    <section id="home" data-section="home">
      <div id="intro" className="hero-bg relative overflow-hidden flex items-center pt-6 pb-12 lg:pt-8 lg:pb-14">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 hero-split hero-split-wide">
          <div className="hero-copy max-w-3xl space-y-6 text-left" data-no-reveal>
            <p className="hero-seq hero-by text-[length:var(--fs-h3)] font-semibold text-ink">FEN1 by Kyozon</p>
            <KineticHeading text={"Less rework and less waste\n~on every window, door and façade job"} className="text-3xl sm:text-4xl lg:text-[clamp(2rem,3vw,2.75rem)] text-ink tracking-tight leading-[1.08] [--k0:60ms]" />
            <p className="hero-seq text-[length:var(--fs-body)] text-muted max-w-xl leading-relaxed" style={{ ["--hs" as string]: "220ms" }}>
              {HERO.lede}
            </p>
            <HomeBau />
          </div>
          <div className="bau-col">
            <BauBanner />
            <BauCountdown />
          </div>
        </div>
      </div>

      <BauTicker />

      <HomeCompare />
      <HomePoints id="cost" content={COST} alt />
      <HomePoints id="why" content={WHY_CHOOSE} />
      <HomeIndustries />
      <HomeIntro />
      <HomeSarvaika />
      <HomeIntegrations />
      <Steps id="start" content={START_STEPS} />
      <HomeClients />
    </section>
  );
}
