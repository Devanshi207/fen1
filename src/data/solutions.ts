export interface IndustrySolution {
  id: string;
  slug: string;
  number: string;
  title: string;
  /** The sub-parts of the heading, shown smaller beside it, e.g. the materials or system types. */
  parts?: string;
  subtitle: string;
  challenge: string;
  solutionSummary: string;
  operationalJourney: {
    step: string;
    action: string;
    module: string;
  }[];
  relevantModules: string[];
  keyBenefits: string[];
}

export const INDUSTRY_SOLUTIONS: IndustrySolution[] = [
  {
    id: "windows-doors",
    slug: "windows-doors",
    number: "01",
    title: "Windows & Doors",
    parts: "Aluminium and uPVC",
    subtitle: "High-volume and bespoke residential and commercial systems",
    challenge: "Manual take-off and cutting mistakes waste material and reduce your margin.",
    solutionSummary: "FEN1 works out materials and cutting lists from your product data and sends them to the saws, with no retyping.",
    operationalJourney: [
      { step: "01. Enquiry and take-off", action: "The estimator reviews the drawings, picks the product series and prepares the cost estimate for the quotation.", module: "ESTIMATION" },
      { step: "02. Site survey", action: "The surveyor records the measurements and photos of every opening on site and files the survey report.", module: "SURVEY" },
      { step: "03. Cutting lists", action: "Design approves the sizes, optimises the profile lengths and produces the cutting list for the saws.", module: "DESIGN" },
      { step: "04. Quality and dispatch", action: "Each unit is inspected before it leaves, and the delivery challan and packing list go out with the load.", module: "QUALITY CONTROL" },
    ],
    relevantModules: ["ESTIMATION", "DESIGN", "STORE", "PRODUCTION", "QUALITY CONTROL", "LOGISTICS & DISPATCH"],
    keyBenefits: [
      "Linear profile nesting that keeps extrusion scrap and off-cuts down",
      "Cutting lists sent directly to CNC saws and machining centres",
      "Instant dealer quotations with live extrusion pricing",
      "Full assembly-bay scheduling and barcode tracking",
    ],
  },
  {
    id: "glass-railing",
    slug: "glass-railing",
    number: "02",
    title: "Glass Railing",
    subtitle: "Balustrades, balconies, staircases and terraces",
    challenge: "One wrong site measurement means glass is ordered again while the installer waits.",
    solutionSummary: "FEN1 carries site measurements into drawings and glass orders, then tracks every panel until it is fixed.",
    operationalJourney: [
      { step: "01. Quote from the run", action: "The estimator prices each run by length, glass type and fixing system, and the quotation follows from that.", module: "ESTIMATION" },
      { step: "02. Measure the site", action: "The surveyor records each run, level and fixing point on site, and the figures go straight to design.", module: "SURVEY" },
      { step: "03. Order glass to size", action: "Glass and hardware are ordered to the drawn sizes and received against the order.", module: "PURCHASE MANAGEMENT" },
      { step: "04. Fit and hand over", action: "Installers work from the panel list, and the job is handed over with its record.", module: "PROJECT MANAGEMENT" },
    ],
    relevantModules: ["ESTIMATION", "SURVEY", "DESIGN", "PURCHASE MANAGEMENT", "STORE", "PROJECT MANAGEMENT"],
    keyBenefits: [
      "Quotes built from each run, glass type and fixing",
      "Site measurements carried into the drawings without retyping",
      "Glass and hardware ordered to the drawn sizes",
      "Every panel traceable from order to installation",
    ],
  },
  {
    id: "facades",
    slug: "facades",
    number: "03",
    title: "Façade",
    parts: "Unitised, semi-unitised and stick-built",
    subtitle: "Façade systems for commercial and high-rise buildings",
    challenge: "Among thousands of parts, one that is late or wrong can delay the whole installation.",
    solutionSummary: "FEN1 plans purchasing and production around the installation programme and tracks every unit to the building.",
    operationalJourney: [
      { step: "01. Estimate by system", action: "Estimation prices unitised, semi-unitised and stick-built systems from the same elevations.", module: "ESTIMATION" },
      { step: "02. Detail and release", action: "Design produces shop drawings and part lists, released in the order the site needs them.", module: "DESIGN" },
      { step: "03. Build and check", action: "Units are assembled and checked in the factory, or components are cut and packed for stick-built work.", module: "PRODUCTION" },
      { step: "04. Deliver and install", action: "Each unit is dispatched in sequence and installed against the programme.", module: "LOGISTICS & DISPATCH" },
    ],
    relevantModules: ["ESTIMATION", "DESIGN", "PROJECT MANAGEMENT", "PURCHASE MANAGEMENT", "PRODUCTION", "QUALITY CONTROL", "LOGISTICS & DISPATCH"],
    keyBenefits: [
      "One job record for unitised, semi-unitised and stick-built systems",
      "Purchasing and production planned against the installation programme",
      "Units and components tracked from the factory to their place on the building",
      "Drawings, part lists and site changes kept on the same job",
    ],
  },
];
