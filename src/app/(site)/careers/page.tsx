import type { Metadata } from "next";
import CareersSection from "@/components/sections/CareersSection";

export const metadata: Metadata = {
  alternates: { canonical: "/careers" },
  title: "Careers",
  description: "Build the future of fenestration with Kyozon: areas where we love to meet talent, who should connect with us, and the current openings.",
};

export default function Page() {
  return (
    <div className="w-full bg-page text-ink font-sans">
      <CareersSection />
    </div>
  );
}
