import type { Metadata } from "next";
import ContactSection from "@/components/sections/ContactSection";
import Faq from "@/components/sections/Faq";
import JsonLd from "@/components/JsonLd";
import { FAQ } from "@/data/faqContent";

export const metadata: Metadata = {
  alternates: { canonical: "/contact" },
  title: "Contact us",
  description: "Request a FEN1 demo or ask the team a question, in a few short clicks, and read the answers to common questions.",
};

/** Search engines read these: the questions answered on this page. */
const QUESTIONS = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export default function Page() {
  return (
    <div className="w-full bg-page text-ink font-sans">
      <JsonLd data={QUESTIONS} />
      <ContactSection />
      <Faq />
    </div>
  );
}
