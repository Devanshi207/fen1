import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import Page from "@/app/(site)/page";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const css = (name: string) => readFileSync(join("src", "app", name), "utf8");

describe("FEN1 logo", () => {
  it("ships the logo as a vector drawing with no background, and the tab icon", () => {
    for (const f of [join("public", "brand", "fen1-wordmark.svg"), join("src", "app", "icon.png")]) expect(existsSync(f)).toBe(true);
    expect(existsSync(join("src", "app", "icon.svg"))).toBe(false);
    // a drawing only: no embedded picture and no background shape
    expect(readFileSync(join("public", "brand", "fen1-wordmark.svg"), "utf8")).not.toMatch(/<image|<rect|base64/);
  });

  it("is the header's brand, linking to the home page", () => {
    render(<Navbar />);
    const link = screen.getByRole("link", { name: /FEN1, home/ });
    expect(link).toHaveAttribute("href", "/");
    expect(within(link).getByRole("img", { name: "FEN1" })).toHaveAttribute("src", expect.stringContaining("fen1-wordmark.svg"));
  });

  it("sits on a top bar of its own background colour, with its bronze under the current page", () => {
    const config = readFileSync(join("src", "config", "theme.config.ts"), "utf8");
    expect(config).toContain('headerBg: "#ffffff"');
    expect(config).toContain('brand: "#a48850"');
    expect(readFileSync(join("public", "brand", "fen1-wordmark.svg"), "utf8")).toContain('fill="#a48850"');
    expect(css("globals.css")).toMatch(/\.nav-link::after \{[^}]*background: var\(--brand\)/);
    render(<Navbar />);
    expect(screen.getByRole("banner")).toHaveClass("bg-header");
  });

  it("is in the footer too", () => {
    render(<Footer />);
    expect(screen.getByRole("img", { name: "FEN1" })).toHaveAttribute("src", expect.stringContaining("fen1-wordmark.svg"));
  });
});

describe("space above a part of the page", () => {
  it("works out where a link stops from the section's own top padding, so the first line lands just under the header", () => {
    const sections = css("sections.css");
    expect(/\[data-section\] \{[^}]*\}/.exec(sections)![0]).toMatch(/--pad: clamp\([^)]*\);\s*scroll-margin-top: calc\(4\.4rem - var\(--pad\) \+ 1\.25rem\)/);
    expect(/\.page-sec \{[^}]*\}/.exec(sections)![0]).toMatch(/padding-block: var\(--pad\)/);
    expect(/\.sec-anchor \{[^}]*\}/.exec(sections)![0]).toMatch(/scroll-margin-top: calc\(4\.4rem - var\(--pad/);
    expect(sections).toMatch(/#solutions, #about, #training, #careers, #contact \{ --pad: clamp\(1\.5rem, 3vw, 2\.5rem\); \}/);
  });

  it("keeps the home hero compact: no screen-high minimum and no stacked top padding", () => {
    render(<Page />);
    const hero = document.getElementById("intro")!;
    expect(hero.className).not.toMatch(/min-h-|pt-28|lg:pt-24/);
    expect(hero.className).toMatch(/pt-6/);
  });
});
