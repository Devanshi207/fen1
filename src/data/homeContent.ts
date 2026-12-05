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
 * the ones Kyozon publishes on kyozon.in. The screen beside them shows demo data, and the page says so.
 */
export const SARVAIKA = {
  title: "Meet Sarvaika, the AI assistant inside FEN1",
  lede: "Sarvaika is the AI chat built into the business management system. It helps your team create quotations without starting from a blank sheet.",
  steps: [
    { name: "Upload your data", text: "Add the details of the project, such as drawings, sizes and item lists." },
    { name: "Ask in chat", text: "Tell Sarvaika what you need in plain words." },
    { name: "Get your quotation", text: "A draft is prepared for you to check and send." },
  ],
  /** The assistant's own screen, with demo data: a closer view of the conversation on the page, the whole screen when selected. */
  screen: {
    alt: "Sarvaika chat in FEN1, with demo data: a project summary for a site meeting, a customer message in German and a site checklist in Arabic",
    close: { src: "/photos/sarvaika-chat-close.webp", width: 996, height: 830 },
    full: { src: "/photos/sarvaika-chat.webp", width: 2000, height: 1250 },
    note: "A conversation with demo data. Select it to see the whole screen.",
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

/** Home, under the heading of the comparison table: the customer's problem in one line. */
export const PROBLEM_LEDE = "Enquiries sit in spreadsheets, site sizes arrive on WhatsApp and dimensions are typed all over again at the saw.";

/** Home, after the problem: what it costs a business to change nothing. Plain consequences, no figures: the company has given none. */
export const COST = {
  title: "What it costs to carry on as you are",
  lede: "The same gaps come back on every job, and someone pays for them each time.",
  items: [
    { name: "Money", text: "A wrong size can mean profile cut a second time or a new pane of glass bought. Both come out of your margin." },
    { name: "Work", text: "A late or missing part leaves an installation team waiting on site. The programme slips and the next job starts late." },
    { name: "People", text: "When only one person holds the figures, quotations and follow-ups stop while they are away. The pressure lands on them when they return." },
  ],
};

/** Home, after the cost: why FEN1 and not another way of doing it. */
export const WHY_CHOOSE = {
  title: "Why choose FEN1",
  lede: "What separate tools and general-purpose software do not give you together.",
  items: [
    { name: "Made for fenestration", text: "It is designed around windows, doors and façades from the start. Your team does not have to bend software written for another trade." },
    { name: "No gaps between teams", text: "Each department picks up the job where the last one left it. Nobody has to ask for the same details twice." },
    { name: "From drawing to saw", text: "Approved cutting lists reach your machines without a second round of typing. That removes a common source of cutting mistakes." },
  ],
};

/** Contact and booking pages, under the form: what happens once a demo is asked for. No length or reply time: none has been given. */
export const DEMO_STEPS = {
  title: "What happens after you book a demo",
  items: [
    { name: "Pick a time", text: "Choose a slot for your demo in the booking calendar." },
    { name: "We confirm it", text: "Our team gets back to you by email or phone." },
    { name: "See your kind of work", text: "The demo follows what you make: windows and doors, glass railing or façades." },
  ],
};

/** Home, before the clients: the way from a first demo to working in FEN1. */
export const START_STEPS = {
  title: "How to get started",
  items: [
    { name: "Demo", text: "Watch FEN1 handle a job like one of yours." },
    { name: "Written proposal", text: "Scope, price and timing are put in writing for you to agree." },
    { name: "Setup", text: "Your products, materials and users are entered into the system." },
    { name: "Training", text: "Every team learns the part it will use each day." },
    { name: "Go live", text: "New jobs start running in FEN1." },
  ],
};
