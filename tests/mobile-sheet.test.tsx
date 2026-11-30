import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import MobileSheet from "@/components/MobileSheet";

const links = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Solutions", href: "/solutions" },
  { name: "Training", href: "/training" },
  { name: "Careers", href: "/careers" },
  { name: "Contact us", href: "/contact" },
];
const opener = () => screen.getByRole("button", { name: "Menu" });
const isOpen = () => document.querySelector(".msheet")!.getAttribute("data-open") === "true";

describe("the menu sheet on phones", () => {
  it("builds its tiles when Menu is first pressed: six pages with the current one marked, and Book a slot", async () => {
    const user = userEvent.setup();
    render(<MobileSheet links={links} pathname="/about" />);
    expect(screen.queryByRole("link")).toBeNull();
    expect(opener()).toHaveAttribute("aria-expanded", "false");
    await user.click(opener());
    expect(opener()).toHaveAttribute("aria-expanded", "true");
    const menu = screen.getByRole("navigation", { name: "Phone" });
    expect(within(menu).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual([...links.map((l) => l.href), "/book"]);
    expect(within(menu).getByRole("link", { name: "About" })).toHaveAttribute("aria-current", "page");
    expect(within(menu).getByRole("link", { name: "Book a slot" })).toBeInTheDocument();
    expect(within(menu).getByRole("button", { name: "Close the menu" })).toHaveFocus();
    expect(document.body.style.overflow).toBe("hidden");
  });

  it("closes on Escape, the handle, a pull down and the dimmed page, giving the focus back and letting the page scroll", async () => {
    const user = userEvent.setup();
    render(<MobileSheet links={links} pathname="/" />);
    await user.click(opener());
    await user.keyboard("{Escape}");
    expect(isOpen()).toBe(false);
    expect(opener()).toHaveFocus();
    expect(document.body.style.overflow).toBe("");
    await user.click(opener());
    await user.click(screen.getByRole("button", { name: "Close the menu" }));
    expect(isOpen()).toBe(false);
    await user.click(opener());
    const handle = screen.getByRole("button", { name: "Close the menu" });
    fireEvent(handle, new MouseEvent("pointerdown", { bubbles: true, clientY: 100 }));
    fireEvent(handle, new MouseEvent("pointerup", { bubbles: true, clientY: 180 }));
    expect(isOpen()).toBe(false);
    await user.click(opener());
    await user.click(document.querySelector(".msheet-dim")!);
    expect(isOpen()).toBe(false);
  });

  it("is closed once the chosen page arrives", async () => {
    const user = userEvent.setup();
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { rerender } = render(<MobileSheet links={links} pathname="/" />);
    await user.click(opener());
    await user.click(screen.getByRole("link", { name: "Careers" }));
    rerender(<MobileSheet links={links} pathname="/careers" />);
    expect(isOpen()).toBe(false);
    // the closed sheet is inert, never hidden from screen readers over a link that still holds the focus
    const sheet = document.getElementById("phone-menu")!;
    expect(sheet).toHaveAttribute("inert");
    expect(sheet).not.toHaveAttribute("aria-hidden");
    vi.restoreAllMocks();
  });

  it("shows only on phones, where the header's menu button and the full-screen menu do not", () => {
    const css = readFileSync(join("src", "app", "globals.css"), "utf8");
    expect(css).toMatch(/\.msheet \{ display: none; \}/);
    expect(css).toMatch(/@media \(max-width: 767px\) \{\s*\.msheet \{ display: block; \}\s*\.menu-overlay \{ display: none; \}/);
    expect(readFileSync(join("src", "components", "Navbar.tsx"), "utf8")).toContain("menu-toggle hidden md:flex lg:hidden");
    expect(css).not.toMatch(/\.dial/);
  });
});
