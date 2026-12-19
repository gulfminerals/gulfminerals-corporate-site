export interface CommodityProduct {
  slug: string;
  name: string;
  formula: string;
  category: "Bulk Ore" | "Industrial Mineral" | "Fertilizer & Chemical";
  summary: string;
  keySpecs: string[];
  specPrompt: string;
  forms: string;
  accent: string;
}

export const MAJOR_PRODUCTS: CommodityProduct[] = [
  {
    slug: "chromite",
    name: "Chromite",
    formula: "Cr₂O₃",
    category: "Bulk Ore",
    summary:
      "Metallurgical, refractory, and chemical-grade chromite ore sourced to target oxide ratios and sizing.",
    keySpecs: ["Chrome oxide (Cr₂O₃) content %", "Cr:Fe ratio (where applicable)", "Ore size: lumps, fines, or concentrate"],
    specPrompt: "Specify Cr₂O₃ content (%), Cr:Fe ratio, ore size (lumps / fines / concentrate), moisture limit, and packing.",
    forms: "Lumps • Concentrates • Fines",
    accent: "#C88A2E",
  },
  {
    slug: "iron-ore",
    name: "Iron Ore",
    formula: "Fe",
    category: "Bulk Ore",
    summary:
      "High-grade iron ore supplied in fines or calibrated lumps for steelmaking and industrial applications.",
    keySpecs: ["Iron (Fe) content %", "Form: fines or lumps", "Silica, alumina & moisture limits"],
    specPrompt: "Specify Fe content (%), form (fines or lumps), particle size range, impurity limits, and vessel/container tonnage.",
    forms: "Fines • Calibrated Lumps",
    accent: "#A84A2A",
  },
  {
    slug: "manganese-ore",
    name: "Manganese Ore",
    formula: "Mn",
    category: "Bulk Ore",
    summary:
      "Silico-manganese and ferro-manganese feedstock ores graded by manganese content and lump size.",
    keySpecs: ["Manganese (Mn) content %", "Lump size distribution", "Phosphorus & iron tolerances"],
    specPrompt: "Specify Mn content (%), lump size (mm), Fe/P tolerances, tonnage, and target port.",
    forms: "Metallurgical Lumps • Fines",
    accent: "#6B5B95",
  },
  {
    slug: "silica-sand",
    name: "Silica Sand",
    formula: "SiO₂",
    category: "Industrial Mineral",
    summary:
      "High-purity washed and graded silica sand for glassmaking, foundry, filtration, and industrial use.",
    keySpecs: ["Silica (SiO₂) purity %", "Grain size / mesh range", "Iron oxide (Fe₂O₃) max %"],
    specPrompt: "Specify SiO₂ purity (%), grain size / mesh range, Fe₂O₃ limit, moisture, and bulk or jumbo bag packing.",
    forms: "Washed • Dried • Graded Mesh",
    accent: "#B89768",
  },
  {
    slug: "urea",
    name: "Urea",
    formula: "CO(NH₂)₂",
    category: "Fertilizer & Chemical",
    summary:
      "Agricultural and industrial-grade urea (46% N) supplied in prilled or granular form with flexible packing.",
    keySpecs: ["Nitrogen (N) content % (e.g. 46%)", "Form: prills or granules", "Biuret & moisture limits"],
    specPrompt: "Specify nitrogen content (%), form (prills or granules), packing (50 kg bags / jumbo bags / bulk), and tonnage.",
    forms: "Prills • Granules",
    accent: "#2E7D6B",
  },
  {
    slug: "granular-sulphur",
    name: "Granular Sulphur",
    formula: "S",
    category: "Fertilizer & Chemical",
    summary:
      "High-purity bright yellow granular sulphur for chemical processing, fertilizer production, and refining.",
    keySpecs: ["Sulphur purity % (e.g. 99.5%+)", "Granule size range", "Ash, acidity & moisture limits"],
    specPrompt: "Specify purity (%), granule size (mm), packaging (jumbo bags / bulk), and delivery port.",
    forms: "Bright Yellow Granules",
    accent: "#D4A72C",
  },
];

export const TRADING_PILLARS = [
  {
    title: "Minerals & Commodities",
    description:
      "Core supply of chromite, iron ore, manganese ore, silica sand, urea, and granular sulphur — plus bespoke sourcing of other minerals on demand.",
  },
  {
    title: "China On-Demand Imports",
    description:
      "Direct sourcing of industrial products and materials from verified Chinese manufacturers. We validate specifications and quote subject to availability and import rules.",
  },
  {
    title: "Shipping & Global Sales",
    description:
      "End-to-end import/export coordination with freight arranged to Dubai for UAE domestic supply and international buyer destinations worldwide.",
  },
];

export const QUOTATION_STEPS = [
  {
    step: "01",
    title: "Identify the product",
    description:
      "Share the mineral grade, chemical specification, or product link, photo, drawing, or model number — including size, finish, and required standards.",
  },
  {
    step: "02",
    title: "Confirm the quantity",
    description:
      "Specify total tonnage (MT) or unit count and how you want the consignment packed (bulk vessel, FCL, jumbo bags, or palletized).",
  },
  {
    step: "03",
    title: "Confirm delivery",
    description:
      "Include your destination address or discharge port, required delivery window, preferred Incoterms (EXW, FOB, CIF, DAP), and primary contact.",
  },
];

export const ENQUIRY_TYPES = [
  "Bulk Minerals & Ores",
  "Industrial Commodities (Urea / Sulphur)",
  "China On-Demand Sourcing",
  "Import / Export & Freight",
  "Other",
] as const;

export const TICKET_CATEGORIES = [
  "Quotation Follow-up",
  "Order & Shipment Status",
  "Product Documentation / COA",
  "Logistics & Customs",
  "Account & Billing",
  "Other",
] as const;
