import type { Metadata } from "next";
import AboutSection from "@/components/sections/AboutSection";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About",
  description: "FEN1 is a purpose-built business management system designed specifically for the window, door and façade industry.",
};

export default function Page() {
  return (
    <div className="w-full bg-page text-ink font-sans">
      <AboutSection />
    </div>
  );
}
