import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import Page from "@/app/(site)/page";
import SolutionsSection from "@/components/sections/SolutionsSection";
import ContactSection from "@/components/sections/ContactSection";
import KineticHeading from "@/components/KineticHeading";

const css = (name: string) => readFileSync(join("src", "app", name), "utf8");

describe("hero", () => {
  it("carries the brief's headline and supporting text, in sentence case", () => {
    render(<Page />);
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1).toHaveAccessibleName("Every window, door and façade project in one connected record");
    expect(screen.getByText("FEN1 is ERP software for fabricators. Estimate, buy, build, dispatch and install, with every step kept in one record.")).toBeInTheDocument();
  });

  it("sets the second line of the headline in the solid brand blue, with no period and no gradient text", () => {
    render(<Page />);
    const accent = document.querySelector("h1 .kinetic-accent");
    expect(accent?.textContent).toBe("in one connected record");
    const rule = /\.kinetic-accent \.kinetic-inner \{[^}]*\}/.exec(css("motion.css"))![0];
    expect(rule).toMatch(/color: var\(--accent\)/);
    expect(rule).not.toMatch(/gradient|background-clip|transparent/);
  });

  it("opens on the headline: no label above it, and the Kyozon line is not in the hero", () => {
    render(<Page />);
    const hero = document.getElementById("intro")!;
    expect(hero.querySelector(".hero-eyebrow")).toBeNull();
    expect(hero).not.toHaveTextContent("An ERP by Kyozon for the fenestration industry");
    expect(hero.querySelector("h1")).toBeInTheDocument();
    expect(hero.querySelector("h1")!.compareDocumentPosition(hero.querySelector("p")!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("goes from its line of text straight to the BAU 2027 meeting: one link to book it, no Book a slot, and the video beside it", () => {
    render(<Page />);
    const hero = document.getElementById("intro")!;
    expect(hero.querySelectorAll("button")).toHaveLength(0);
    expect(within(hero).getByRole("heading", { level: 2, name: "Meet us at BAU 2027 in Munich" })).toBeInTheDocument();
    expect(hero).toHaveTextContent("Come to Hall B4, Stand 527, and we will show you a project running from enquiry to handover.");
    const links = within(hero).getAllByRole("link");
    expect(links.map((l) => [l.textContent, l.getAttribute("href")])).toEqual([
      ["Book a meeting at the fair", "/contact#meeting"],
    ]);
    // after the hero's own line, and only once on the page
    const [line, meeting] = [hero.querySelector("p")!, document.getElementById("bau")!];
    expect(line.compareDocumentPosition(meeting) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(document.querySelectorAll("#bau")).toHaveLength(1);
    expect(within(hero).getByLabelText(/We are participating in BAU 2027/)).toBeInTheDocument();
    // no demo screen and no banner strip
    expect(hero.querySelector(".hero-screen, .bau-strip")).toBeNull();
    expect(within(hero).queryByRole("img", { name: /demo image|BAU 2027, January/i })).toBeNull();
  });

  it("names Kyozon in the footer only: no 'by Kyozon' anywhere else on the Home page", () => {
    render(<Page />);
    expect(document.body.textContent).not.toMatch(/by Kyozon/i);
  });

  it("has a plain white background, and the hero has no photo", () => {
    expect(/\.hero-bg \{[^}]*\}/.exec(css("sections.css"))![0]).toBe(".hero-bg { background: var(--bg); }");
    expect(css("motion.css")).not.toMatch(/\.hero-media::before/);
  });
});

describe("KineticHeading accent", () => {
  it("strips the ~ marker from the text and the accessible name", () => {
    render(<KineticHeading text={"First line\n~Second line"} />);
    expect(screen.getByRole("heading")).toHaveAccessibleName("First line Second line");
    expect(document.querySelectorAll(".kinetic-accent")).toHaveLength(1);
    expect(document.body.textContent).not.toContain("~");
  });
});

describe("section identities", () => {
  it("keeps every part of the page in one neutral rhythm: white and a light grey in turn, with hairlines, and no tinted gradient", () => {
    render(<Page />);
    expect(document.getElementById("compare")).toBeTruthy();
    expect(document.getElementById("drawing")).toBeNull(); // no window drawing
    expect(document.getElementById("roadmap")).toBeNull(); // the Workflow is on the Solutions page
    const sections = css("sections.css");
    expect(sections).toMatch(/#solutions, #training, #contact \{ background: var\(--surface\); \}/);
    expect(sections).toMatch(/#roadmap, #about, #careers \{ background: var\(--bg\); \}/);
    expect(sections).not.toMatch(/linear-gradient|soft-lavender|soft-teal|soft-pink/);
    expect(readFileSync(join("src", "config", "theme.config.ts"), "utf8")).toMatch(/surface: "#f8f7f3"/);
  });

  it("does not make any section a gradient", () => {
    const sections = css("sections.css");
    for (const sel of [".page-sec", ".page-sec-alt"]) expect(new RegExp("\\" + sel + " \\{[^}]*gradient").test(sections)).toBe(false);
  });

  it("colours the workflow and the primary buttons in the one solid brand blue", () => {
    expect(/^\.wf2-fill \{[^}]*\}/m.exec(css("motion.css"))![0]).toMatch(/background: var\(--accent\)/);
    const button = /^\.bg-accent \{[^}]*\}/m.exec(css("globals.css"))![0];
    expect(button).toMatch(/background-color: var\(--accent\)/);
    expect(button).not.toMatch(/gradient/);
  });

  it("gives every industry the same accent, not a colour each", async () => {
    const user = userEvent.setup();
    render(<SolutionsSection />);
    const fills = new Set<string>();
    for (const tab of screen.getAllByRole("tab").filter((t) => t.id.startsWith("sol-tab-"))) {
      await user.click(tab);
      fills.add((document.querySelector(".sol-body") as HTMLElement).style.getPropertyValue("--tone-fill"));
    }
    expect(fills.size).toBe(1);
  });
});

describe("contact section", () => {
  it("has no gradient call-to-action band: just the photo and the form, which carries the demo / question choice", () => {
    render(<ContactSection />);
    expect(document.querySelector(".cta-band, .cta-title, .cta-actions")).toBeNull();
    const contact = document.getElementById("contact")!;
    expect(within(contact).getByRole("radio", { name: "I'd like a demo" })).toBeInTheDocument();
    expect(within(contact).getByRole("radio", { name: "I have a question" })).toBeInTheDocument();
    expect(within(contact).queryByText(/See how FEN1 fits/)).toBeNull();
    expect(css("sections.css")).not.toMatch(/\.cta-/);
  });
});
