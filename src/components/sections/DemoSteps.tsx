import { DEMO_STEPS } from "@/data/homeContent";

/** What happens after a demo is asked for. It sits in the same column as the form, straight under it (Contact and booking pages). */
export default function DemoSteps() {
  return (
    <div id="after-demo" className="demo-steps">
      <h2 className="qr-title">{DEMO_STEPS.title}</h2>
      <ol>
        {DEMO_STEPS.items.map((s, i) => (
          <li key={s.name}>
            <span className="tech about-n">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h3 className="wiz-opt-title">{s.name}</h3>
              <p className="wiz-opt-hint">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
