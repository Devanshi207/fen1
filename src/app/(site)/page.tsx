import type { Metadata } from "next";
import HomeIntro from "@/components/HomeIntro";
import HomeSection from "@/components/sections/HomeSection";
import JsonLd from "@/components/JsonLd";
import { CONTACT } from "@/data/contact";
import { SITE_URL } from "@/lib/site";

const DESCRIPTION = "FEN1 is a business management system for window, door and façade makers: one connected record from enquiry to handover.";

/** Search engines read these: who FEN1 is and what the software is. Nothing here is not on the site. */
const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "FEN1",
      url: SITE_URL,
      logo: `${SITE_URL}/brand/fen1-share.png`,
      email: CONTACT.email,
      telephone: CONTACT.phone,
    },
    {
      "@type": "SoftwareApplication",
      name: "FEN1",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      description: DESCRIPTION,
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

/**
 * The home page: the hero, the drawing that resolves into a window, and the workflow. Solutions, About, Training, Careers and
 * Contact are pages of their own (see the other folders in app/(site)); the header and footer are shared (app/(site)/layout.tsx).
 */
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Page() {
  return (
    <div className="w-full bg-page text-ink font-sans">
      <JsonLd data={STRUCTURED_DATA} />
      <HomeIntro />
      <HomeSection />
    </div>
  );
}
