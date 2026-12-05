import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import BookPage from "@/app/(site)/book/page";
import ContactPage from "@/app/(site)/contact/page";
import HomeSection from "@/components/sections/HomeSection";
import { COST, DEMO_STEPS, PROBLEM_LEDE, START_STEPS, WHY_CHOOSE } from "@/data/homeContent";

const before = (a: string, b: string) => Boolean(document.getElementById(a)!.compareDocumentPosition(document.getElementById(b)!) & Node.DOCUMENT_POSITION_FOLLOWING);

describe("the order a buyer decides in", () => {
  it("Home goes from the problem to its cost, to why FEN1, and ends with how to get started before the clients", () => {
    render(<HomeSection />);
    const order = ["intro", "compare", "cost", "why", "industries", "what-is-fen1", "sarvaika", "integrations", "start", "clients"];
    order.slice(1).forEach((id, i) => expect(before(order[i], id), `${order[i]} before ${id}`).toBe(true));
    expect(document.getElementById("compare")).toHaveTextContent(PROBLEM_LEDE);
    for (const block of [COST, WHY_CHOOSE, START_STEPS]) expect(screen.getByRole("heading", { level: 2, name: block.title })).toBeInTheDocument();
    expect(document.querySelectorAll("#start .steps li")).toHaveLength(START_STEPS.items.length);
  });

  it.each([["Contact", ContactPage, "contact"], ["booking", BookPage, "book"]] as const)("the %s page says what happens after booking, under the form", (_name, Page, form) => {
    render(<Page />);
    expect(screen.getByRole("heading", { level: 2, name: DEMO_STEPS.title })).toBeInTheDocument();
    const steps = document.getElementById("after-demo")!;
    expect(document.getElementById(form)!.querySelector(".contact-form > .demo-steps")).toBe(steps);
    expect(steps.previousElementSibling).not.toBeNull();
    expect([...document.querySelectorAll("#after-demo h3")].map((h) => h.textContent)).toEqual(DEMO_STEPS.items.map((i) => i.name));
  });
});
