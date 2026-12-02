import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import ContactSection from "@/components/sections/ContactSection";
import Footer from "@/components/Footer";

describe("how to reach the team", () => {
  it("shows the phone number and the email on the Contact page, as links", () => {
    render(<ContactSection />);
    expect(screen.getByRole("link", { name: "+91 93276 68052" })).toHaveAttribute("href", "tel:+919327668052");
    expect(screen.getByRole("link", { name: "info@kyozon.in" })).toHaveAttribute("href", "mailto:info@kyozon.in");
  });

  it("keeps Contact us, the phone and the email under Contact us in the footer (no demo or meeting links), with About us holding the company links", () => {
    render(<Footer />);
    const col = (title: string) => screen.getByText(title, { selector: "span" }).parentElement as HTMLElement;
    const contact = col("Contact us");
    for (const name of ["Contact us", "+91 93276 68052", "info@kyozon.in"]) expect(Array.from(contact.querySelectorAll("a")).map((a) => a.textContent)).toContain(name);
    expect(contact.textContent).not.toMatch(/Request a demo|Book a meeting/);
    expect(screen.queryByText("Platform philosophy")).toBeNull();
    const about = col("About us");
    expect(Array.from(about.querySelectorAll("a")).map((a) => a.textContent)).toEqual(["About FEN1"]);
    expect(screen.queryByText("Company")).toBeNull();
  });

  it("links Kyozon's Instagram, X and Facebook in the footer, each as a named icon that opens in a new tab", () => {
    render(<Footer />);
    const links = [
      ["Instagram", "https://www.instagram.com/kyozon_in"],
      ["X", "https://x.com/kyozon_in"],
      ["Facebook", "https://www.facebook.com/share/1HbFJMrScE/"],
    ];
    for (const [name, href] of links) {
      const link = screen.getByRole("link", { name: `Kyozon on ${name} (opens in a new tab)` });
      expect(link).toHaveAttribute("href", href);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
      expect(link.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    }
  });

  it("names Kyozon in the footer, as 'FEN1 by Kyozon'", () => {
    render(<Footer />);
    expect(screen.getByText("FEN1 by Kyozon")).toBeInTheDocument();
  });
});
