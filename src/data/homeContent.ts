/**
 * The words of the new Home sections: the hero line, the BAU meeting, the machines and systems, who is behind FEN1, the
 * questions people ask, and the closing call. Same rules as the rest of the site's content: plain words, no hype, no figure the
 * company has not given (the director's "over 25 years" and the BAU 2027 dates are the only ones), and nothing here repeats a
 * sentence from another page. The industries are not written again here: Home reads them from data/solutions.ts. The modules and the twelve stages
 * of a project are told once, on the Solutions page.
 */

/** The hero: the one line under the headline. The BAU meeting (BAU, below) follows it. */
export const HERO = {
  lede: "FEN1 is a business management system for fabricators. Estimate, buy, build, dispatch and install, with every step kept in one record.",
};

/** Home, the strip under the BAU line: where to go for each part of the trade. Titles and subtitles come from data/solutions.ts. */
export const INDUSTRIES_HEAD = {
  title: "Choose your solution",
  lede: "Each one has its own modules and its own way of running a project.",
};

/**
 * Home, Sarvaika: the AI assistant inside FEN1 (it is part of the software, not a chat on this website). The facts are
 * the ones Kyozon publishes on kyozon.in. The conversation beside them is an example, and the page says so.
 */
export const SARVAIKA = {
  title: "Meet Sarvaika, the AI assistant inside FEN1",
  lede: "Sarvaika is the AI chat built into the business management system. It helps your team create quotations without starting from a blank sheet.",
  steps: [
    { name: "Upload your data", text: "Add the details of the project, such as drawings, sizes and item lists." },
    { name: "Ask in chat", text: "Tell Sarvaika what you need in plain words." },
    { name: "Get your quotation", text: "A draft is prepared for you to check and send." },
  ],
  example: {
    file: "window-schedule.pdf",
    ask: "Create a quotation for these windows.",
    reply: "I have read the file and prepared a draft. Please check the sizes and rates before sending.",
    result: "Draft quotation",
    note: "An example conversation, for illustration.",
  },
};

/**
 * Home, our clients: companies that use FEN1. Add one only with its permission: put the logo (on a white or transparent
 * background, edges trimmed) in public/clients and add a line here with its pixel size.
 */
export const CLIENTS: { title: string; items: { name: string; logo: string; alt: string; width: number; height: number }[] } = {
  title: "Our clients",
  items: [{ name: "Accorr", logo: "/clients/accorr.png", alt: "Accorr: door, window, facade", width: 530, height: 389 }],
};

/**
 * Home, machines and systems. Each item is something the platform does with the world outside it, taken from what the system
 * does today. Names of machine makers, CAD programs or accounting packages are NOT written here, because none has been
 * confirmed: add the ones you can stand behind to NAMED_INTEGRATIONS below and they appear on the page by themselves.
 */
export const INTEGRATIONS = {
  title: "Connecting operations, execution, and decision-making, from the shop floor to the project site and the office.",
  lede: "FEN1 works with the equipment and people around the project, not only with the screen in front of you.",
  items: [
    { name: "Saws and machining centres", text: "Cutting lists go from the system to the machines, and progress comes back from the shop floor." },
    { name: "Phones and tablets", text: "Measurements, site photographs and snag lists are entered on a phone or tablet against the right project." },
    { name: "Barcodes", text: "Incoming material is barcoded, so stock and off-cuts can be found by the bar." },
    { name: "Dealers and the accounts team", text: "Dealers sign in to their own area, and costs and invoices stay on the project for the finance team." },
  ],
  askLine: "Show us the machines and programs you use. We’ll show you how they connect, communicate and work together.",
};

/** Systems you can name and stand behind, for example { name: "Your CNC saw make", kind: "Machine" }. Empty until you add them. */
export const NAMED_INTEGRATIONS: { name: string; kind: string }[] = [];

/** Home, the BAU 2027 meeting: the dates and the place are the ones in the line above it. */
export const BAU = {
  title: "Meet us at BAU 2027 in Munich",
  text: "Come to Hall B4, Stand 527, and we will show you a project running from enquiry to handover.",
  cta: { label: "Book a demo", href: "/contact#meeting" },
};
