import type { Metadata } from "next";
import TrainingSection from "@/components/sections/TrainingSection";

export const metadata: Metadata = {
  alternates: { canonical: "/training" },
  title: "Training",
  description: "Each team is trained on the modules it works in, following the same workflow from enquiry to handover.",
};

export default function Page() {
  return (
    <div className="w-full bg-page text-ink font-sans">
      <TrainingSection />
    </div>
  );
}
