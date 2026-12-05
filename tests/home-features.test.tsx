import { describe, expect, it } from "vitest";
import { render, within, fireEvent, screen } from "@testing-library/react";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import HomeSection from "@/components/sections/HomeSection";
import ContactPage from "@/app/(site)/contact/page";
import Footer from "@/components/Footer";
import { FAQ } from "@/data/faqContent";
import { CLIENTS, SARVAIKA } from "@/data/homeContent";

describe("our clients on the home page", () => {
  it("is the last block, just above the footer, and shows each client's logo under a heading", () => {
    render(<HomeSection />);
    const block = document.getElementById("clients")!;
    expect(block.parentElement!.lastElementChild).toBe(block);
    expect(within(block).getByRole("heading", { name: "Our clients" })).toBeInTheDocument();
    expect(CLIENTS.items.map((c) => c.name)).toContain("Accorr");
    for (const c of CLIENTS.items) {
      expect(existsSync(join("public", c.logo))).toBe(true);
      expect(within(block).getByRole("img", { name: c.alt })).toBeInTheDocument();
    }
  });
});

describe("Sarvaika, the AI assistant inside the ERP", () => {
  it("is written about on the home page: three steps and its screen, which says the data is demo data", () => {
    render(<HomeSection />);
    const block = document.getElementById("sarvaika")!;
    expect(within(block).getByRole("heading", { level: 2, name: SARVAIKA.title })).toBeInTheDocument();
    expect(within(block).getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(SARVAIKA.steps.map((s) => s.name));
    expect(block).toHaveTextContent(SARVAIKA.screen.note);
    expect(within(block).getByRole("img", { name: SARVAIKA.screen.alt })).toHaveAttribute("src", SARVAIKA.screen.close.src);
    for (const shot of [SARVAIKA.screen.close, SARVAIKA.screen.full]) expect(existsSync(join("public", shot.src))).toBe(true);
    // nothing to type into: it is a description, not a working chat
    expect(block.querySelector("input, textarea, form")).toBeNull();
    // the one button opens the whole screen, and Escape closes it again
    fireEvent.click(within(block).getByRole("button", { name: "Sarvaika screen: open full screen" }));
    expect(screen.getByRole("dialog", { name: "Sarvaika screen" }).querySelector("img")).toHaveAttribute("src", SARVAIKA.screen.full.src);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("is not a chat on the website", () => {
    const layout = readFileSync(join("src", "app", "(site)", "layout.tsx"), "utf8");
    expect(layout).not.toMatch(/Sarvaika/);
    expect(existsSync(join("src", "components", "Sarvaika.tsx"))).toBe(false);
  });
});

describe("the FAQ", () => {
  it("is on the Contact page, under the form, and no longer on the home page", () => {
    const home = render(<HomeSection />);
    expect(document.getElementById("faq")).toBeNull();
    home.unmount();
    render(<ContactPage />);
    const faq = document.getElementById("faq")!;
    expect(within(faq).getByRole("heading", { level: 2, name: "FAQ" })).toBeInTheDocument();
    expect(faq.querySelectorAll("details")).toHaveLength(FAQ.length);
    expect(document.getElementById("contact")!.compareDocumentPosition(faq) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(document.querySelector('script[type="application/ld+json"]')!.textContent).toContain("FAQPage");
  });

  it("is where the footer's FAQ link goes", () => {
    const { getByRole } = render(<Footer />);
    expect(getByRole("link", { name: "FAQ" })).toHaveAttribute("href", "/contact#faq");
  });
});
