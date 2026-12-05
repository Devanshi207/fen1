import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import ContactSection from "@/components/sections/ContactSection";
import Footer from "@/components/Footer";

describe("how to reach the team", () => {
  it("shows the phone number and the email on the Contact page, as links", () => {
    render(<ContactSection />);
    expect(screen.getByRole("link", { name: "+91 75748 05113" })).toHaveAttribute("href", "tel:+917574805113");
    expect(screen.getByRole("link", { name: "info@kyozon.in" })).toHaveAttribute("href", "mailto:info@kyozon.in");
  });

  it("keeps Contact us, the phone and the email under Contact us in the footer (no demo or meeting links), with About us holding the company links", () => {
    render(<Footer />);
    const col = (title: string) => screen.getByText(title, { selector: "span" }).parentElement as HTMLElement;
    const contact = col("Contact us");
    for (const name of ["Contact us", "+91 75748 05113", "info@kyozon.in"]) expect(Array.from(contact.querySelectorAll("a")).map((a) => a.textContent)).toContain(name);
    expect(contact.textContent).not.toMatch(/Request a demo|Book a meeting/);
    expect(screen.queryByText("Platform philosophy")).toBeNull();
    const about = col("About us");
    expect(Array.from(about.querySelectorAll("a")).map((a) => a.textContent)).toEqual(["About FEN1"]);
    expect(screen.queryByText("Company")).toBeNull();
  });

  it("names Kyozon in the footer, as 'FEN1 by Kyozon'", () => {
    render(<Footer />);
    expect(screen.getByText("FEN1 by Kyozon")).toBeInTheDocument();
  });
});
