import { TRACKS } from "@/data/trainingContent";
import SectionHead from "./SectionHead";
import SectionPhoto from "./SectionPhoto";

/** Role-based training: one short block per team, with a few sentences on what the role does. */
export default function TrainingSection() {
  return (
    <section id="training" data-section="training" className="page-sec">
      <span id="roles" className="sec-anchor" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 sec-split">
        <SectionHead title="Training by role">
          Each team is trained on the modules it uses, following the same workflow from enquiry to handover.
        </SectionHead>
        <SectionPhoto src="/photos/sections.webp" alt="Aluminium window and door profiles in different sections, lined up on a workshop bench." />
        <div className="train-grid">
          {TRACKS.map((t) => (
            <div key={t.num} className="train-item">
              <p className="tech train-n">{t.num}</p>
              <h3 className="train-title">{t.title}</h3>
              <p className="train-team">{t.team}</p>
              <p className="train-text">{t.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
