import SectionHead from "./SectionHead";

interface StepList {
  title: string;
  items: { name: string; text: string }[];
}

/** A short numbered path, in the same columns as the points above it on the Home page. */
export default function Steps({ id, content }: { id: string; content: StepList }) {
  return (
    <div id={id} className="page-sec">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHead title={content.title} />
        <ol className="int-grid steps">
          {content.items.map((s, i) => (
            <li key={s.name}>
              <span className="tech about-n">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="int-name">{s.name}</h3>
              <p className="int-text">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
