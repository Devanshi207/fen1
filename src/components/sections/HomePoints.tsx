import SectionHead from "./SectionHead";

interface Points {
  title: string;
  lede: string;
  items: { name: string; text: string }[];
}

/** Home: a heading, one line under it, and the points side by side (used for the cost of changing nothing and for why FEN1). */
export default function HomePoints({ id, content, alt = false }: { id: string; content: Points; alt?: boolean }) {
  return (
    <div id={id} className={`page-sec${alt ? " page-sec-alt" : ""}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHead title={content.title}>{content.lede}</SectionHead>
        <ul className="int-grid">
          {content.items.map((i) => (
            <li key={i.name}>
              <h3 className="int-name">{i.name}</h3>
              <p className="int-text">{i.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
