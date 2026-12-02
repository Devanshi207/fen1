import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

describe("Navbar", () => {
  it("shows the main pages and no Products entry once the menu is open", async () => {
    render(<Navbar />);
    await userEvent.setup().click(screen.getAllByRole("button")[0]);
    const nav = screen.getByRole("navigation", { name: "Main" });
    const labels = [...nav.querySelectorAll(".menu-link-text")].map((n) => n.textContent?.trim());
    expect(labels).toEqual(expect.arrayContaining(["Home", "Solutions", "About", "Training", "Careers", "Contact us"]));
    expect(labels.some((l) => /product/i.test(l ?? ""))).toBe(false);
  });
});

describe("Navbar menu", () => {
  it("opens a menu of the six pages and closes on Escape", async () => {
    const user = userEvent.setup();
    render(<Navbar />);
    // the menu is not built until it is first opened
    expect(document.querySelector(".menu-overlay")).toBeNull();
    await user.click(screen.getAllByRole("button")[0]);
    const menu = document.querySelector(".menu-overlay") as HTMLElement;
    expect(menu).toBeTruthy();
    expect(menu).toHaveAttribute("data-open", "true");
    expect(within(menu).getAllByRole("link")).toHaveLength(6);
    // every entry is a link to a page of its own
    expect(within(menu).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/", "/about", "/solutions", "/training", "/careers", "/contact"]);
    await user.keyboard("{Escape}");
    expect(screen.getAllByRole("button")[0]).toHaveAttribute("aria-expanded", "false");
    // closed, it stays in the page (so it can wipe away) but is marked hidden
    expect(menu).toHaveAttribute("data-open", "false");
    expect(menu).toHaveAttribute("inert");
    expect(menu).not.toHaveAttribute("aria-hidden");
  });
});

describe("Footer", () => {
  it("has Solutions, Resources, About us and Contact us columns but no Products column", () => {
    render(<Footer />);
    expect(screen.getByText("Solutions")).toBeInTheDocument();
    expect(screen.getByText("Resources")).toBeInTheDocument();
    expect(screen.getByText("About us")).toBeInTheDocument();
    expect(screen.getAllByText("Contact us")).toHaveLength(2);
    expect(screen.queryByText("Products")).not.toBeInTheDocument();
    // sentence case, not shouting labels
    expect(document.querySelector("footer")!.innerHTML).not.toMatch(/\buppercase\b/);
  });

  it("links to the third industry by its name, Façade", () => {
    render(<Footer />);
    expect(screen.getByRole("link", { name: "Façade" })).toHaveAttribute("href", "/solutions#facades");
    expect(document.body.textContent).not.toMatch(/curtain wall/i);
  });

  it("opens each legal note in place and closes it with Escape", async () => {
    const user = userEvent.setup();
    render(<Footer />);
    for (const name of ["Privacy policy", "Terms of service", "Enterprise security"]) {
      await user.click(screen.getByRole("button", { name }));
      expect(screen.getByRole("dialog", { name })).toBeInTheDocument();
      await user.keyboard("{Escape}");
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    }
  });
});
