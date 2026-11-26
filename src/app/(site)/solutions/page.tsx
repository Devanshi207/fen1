import type { Metadata } from "next";
import SolutionsSection from "@/components/sections/SolutionsSection";
import Workflow from "@/components/Workflow";

export const metadata: Metadata = {
  alternates: { canonical: "/solutions" },
  title: "Solutions",
  description: "Windows and doors, glass railing and curtain wall: what each one uses, and the whole job from enquiry to handover, stage by stage.",
};

export default function Page() {
  return (
    <div className="w-full bg-page text-ink font-sans">
      <Workflow />
      <SolutionsSection />
    </div>
  );
}
