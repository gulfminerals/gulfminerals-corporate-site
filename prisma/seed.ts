import { PrismaClient, UserRole, SpecDataSource } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const SEED_PRODUCTS = [
  {
    slug: "chromite",
    name: "Chromite",
    formula: "Cr₂O₃",
    category: "Bulk Ore",
    summary:
      "Metallurgical, refractory, and chemical-grade chromite ore sourced to target oxide ratios and sizing.",
    description:
      "Gulf Minerals coordinates bulk chromite sourcing for ferrochrome smelters, refractory manufacturers, and chemical processors. Enquiries are matched to verified supplier lots based on target Cr₂O₃ content, Cr:Fe ratio, and sizing.",
    forms: "Lumps, Concentrates, Fines",
    packagingOptions: "Bulk vessel, 1 MT / 1.25 MT jumbo bags, FCL container",
    moq: "Subject to lot & freight mode (typically 500 MT+)",
    loadingPort: "To be confirmed per verified lot",
    imageUrl: "/images/minerals/chromite.jpg",
    galleryImages: ["/images/minerals/chromite.jpg"],
    sortOrder: 1,
    specs: [
      { parameter: "Chrome Oxide (Cr₂O₃)", illustrativeRange: "38% – 48% (illustrative)", unit: "%", notes: "Target grade specified per buyer enquiry" },
      { parameter: "Cr : Fe Ratio", illustrativeRange: "1.8 : 1 – 2.8 : 1 (illustrative)", unit: "Ratio", notes: "Metallurgical vs. refractory dependent" },
      { parameter: "Silica (SiO₂)", illustrativeRange: "4% – 10% max (illustrative)", unit: "%", notes: "Confirmed on lot COA" },
      { parameter: "Ore Size", illustrativeRange: "0–10 mm fines / 10–100 mm lumps (illustrative)", unit: "mm", notes: "Custom screening on request" },
      { parameter: "Moisture", illustrativeRange: "2% – 5% max (illustrative)", unit: "%", notes: "Assayed at loading port" },
    ],
  },
  {
    slug: "iron-ore",
    name: "Iron Ore",
    formula: "Fe",
    category: "Bulk Ore",
    summary:
      "High-grade iron ore supplied in fines or calibrated lumps for steelmaking and industrial applications.",
    description:
      "We coordinate iron ore supply in fines and calibrated lumps for steel mills and industrial consumers across the UAE and international ports. Verified assay reports are provided per confirmed shipment.",
    forms: "Fines, Calibrated Lumps",
    packagingOptions: "Bulk vessel, FCL containers, Jumbo bags",
    moq: "Subject to vessel/container allocation",
    loadingPort: "To be confirmed per verified lot",
    imageUrl: "/images/minerals/iron-ore.jpg",
    galleryImages: ["/images/minerals/iron-ore.jpg"],
    sortOrder: 2,
    specs: [
      { parameter: "Iron (Fe) Content", illustrativeRange: "58% – 65% (illustrative)", unit: "%", notes: "Grade confirmed per consignment" },
      { parameter: "Silica (SiO₂) + Alumina (Al₂O₃)", illustrativeRange: "4% – 9% max (illustrative)", unit: "%", notes: "Impurity limits specified by buyer" },
      { parameter: "Phosphorus (P) & Sulphur (S)", illustrativeRange: "≤ 0.08% (illustrative)", unit: "%", notes: "Subject to independent inspection" },
      { parameter: "Particle Size", illustrativeRange: "0–10 mm fines / 10–40 mm lumps (illustrative)", unit: "mm", notes: "Screening tolerance per contract" },
      { parameter: "Moisture", illustrativeRange: "4% – 8% max (illustrative)", unit: "%", notes: "TML / FMP verified prior to loading" },
    ],
  },
  {
    slug: "manganese-ore",
    name: "Manganese Ore",
    formula: "Mn",
    category: "Bulk Ore",
    summary:
      "Silico-manganese and ferro-manganese feedstock ores graded by manganese content and lump size.",
    description:
      "Gulf Minerals sources manganese ore for alloy producers and industrial buyers. Buyers specify target Mn percentage, lump sizing, and iron/phosphorus tolerances for tailored quotation.",
    forms: "Metallurgical Lumps, Fines",
    packagingOptions: "Bulk vessel, 1 MT jumbo bags, 20ft FCL",
    moq: "Subject to lot & destination port",
    loadingPort: "To be confirmed per verified lot",
    imageUrl: "/images/minerals/manganese-ore.jpg",
    galleryImages: ["/images/minerals/manganese-ore.jpg"],
    sortOrder: 3,
    specs: [
      { parameter: "Manganese (Mn) Content", illustrativeRange: "32% – 46% (illustrative)", unit: "%", notes: "Metallurgical grade range" },
      { parameter: "Iron (Fe) Content", illustrativeRange: "4% – 14% (illustrative)", unit: "%", notes: "Mn:Fe ratio confirmed per lot" },
      { parameter: "Silica (SiO₂)", illustrativeRange: "8% – 18% (illustrative)", unit: "%", notes: "Assayed per consignment" },
      { parameter: "Phosphorus (P)", illustrativeRange: "≤ 0.12% (illustrative)", unit: "%", notes: "Low-P options subject to availability" },
      { parameter: "Lump Size", illustrativeRange: "10–80 mm (illustrative)", unit: "mm", notes: "Fines ratio agreed in contract" },
    ],
  },
  {
    slug: "silica-sand",
    name: "Silica Sand",
    formula: "SiO₂",
    category: "Industrial Mineral",
    summary:
      "High-purity washed and graded silica sand for glassmaking, foundry, filtration, and industrial use.",
    description:
      "Supplied in washed, dried, and precision-graded mesh fractions for glass manufacturing, foundry casting, water filtration, and construction chemicals.",
    forms: "Washed, Dried, Graded Mesh",
    packagingOptions: "Bulk, 1 MT / 1.5 MT jumbo bags, 25/50 kg bags",
    moq: "1 FCL container or bulk allocation",
    loadingPort: "To be confirmed per verified lot",
    imageUrl: "/images/minerals/silica-sand.jpg",
    galleryImages: ["/images/minerals/silica-sand.jpg"],
    sortOrder: 4,
    specs: [
      { parameter: "Silica (SiO₂) Purity", illustrativeRange: "98.0% – 99.5%+ (illustrative)", unit: "%", notes: "Application-dependent purity" },
      { parameter: "Iron Oxide (Fe₂O₃)", illustrativeRange: "0.02% – 0.15% max (illustrative)", unit: "%", notes: "Low-iron grades for float/container glass" },
      { parameter: "Grain / Mesh Size", illustrativeRange: "20–120 mesh / 0.1–1.2 mm (illustrative)", unit: "Mesh / mm", notes: "Custom sieve profile on request" },
      { parameter: "Moisture", illustrativeRange: "≤ 0.5% dried / ≤ 5% washed (illustrative)", unit: "%", notes: "Kiln-dried or washed specification" },
    ],
  },
  {
    slug: "urea",
    name: "Urea",
    formula: "CO(NH₂)₂",
    category: "Fertilizer & Chemical",
    summary:
      "Agricultural and industrial-grade urea (46% N) supplied in prilled or granular form with flexible packing.",
    description:
      "Gulf Minerals coordinates prilled and granular urea procurement for agricultural distributors and industrial resin/chemical buyers, with flexible bagging or bulk vessel options.",
    forms: "Prills, Granules",
    packagingOptions: "50 kg PP/PE bags, 500/1000 kg jumbo bags, Bulk",
    moq: "Subject to packing & port",
    loadingPort: "To be confirmed per verified lot",
    imageUrl: "/images/minerals/urea.jpg",
    galleryImages: ["/images/minerals/urea.jpg"],
    sortOrder: 5,
    specs: [
      { parameter: "Nitrogen (N) Content", illustrativeRange: "46.0% min (illustrative)", unit: "%", notes: "Standard commercial grade" },
      { parameter: "Biuret", illustrativeRange: "≤ 1.0% max (illustrative)", unit: "%", notes: "Confirmed via COA" },
      { parameter: "Moisture", illustrativeRange: "≤ 0.5% max (illustrative)", unit: "%", notes: "Free-flowing anti-caking treated" },
      { parameter: "Granulometry", illustrativeRange: "1–2.8 mm prills / 2–4 mm granules (illustrative)", unit: "mm", notes: "Specify prilled or granular" },
    ],
  },
  {
    slug: "granular-sulphur",
    name: "Granular Sulphur",
    formula: "S",
    category: "Fertilizer & Chemical",
    summary:
      "High-purity bright yellow granular sulphur for chemical processing, fertilizer production, and refining.",
    description:
      "Bright yellow formed granular sulphur coordinated for sulphuric acid plants, fertilizer blenders, and industrial chemical manufacturers.",
    forms: "Bright Yellow Granules",
    packagingOptions: "1 MT / 1.25 MT jumbo bags, 50 kg bags, Bulk",
    moq: "Subject to vessel/container allocation",
    loadingPort: "To be confirmed per verified lot",
    imageUrl: "/images/minerals/granular-sulphur.jpg",
    galleryImages: ["/images/minerals/granular-sulphur.jpg"],
    sortOrder: 6,
    specs: [
      { parameter: "Sulphur (S) Purity", illustrativeRange: "99.5% – 99.9% min (illustrative)", unit: "%", notes: "Dry basis" },
      { parameter: "Ash Content", illustrativeRange: "≤ 0.05% max (illustrative)", unit: "%", notes: "Confirmed on lot COA" },
      { parameter: "Moisture", illustrativeRange: "≤ 0.5% max (illustrative)", unit: "%", notes: "Assayed at loading" },
      { parameter: "Granule Size", illustrativeRange: "2 – 6 mm (illustrative)", unit: "mm", notes: "Low dust / formed granules" },
    ],
  },
  {
    slug: "other-commodities",
    name: "Other Commodities & China Sourcing",
    formula: "Custom",
    category: "On-Demand Sourcing",
    summary:
      "Specialized minerals, industrial raw materials, and China manufacturer imports sourced to your specification.",
    description:
      "Beyond our core six commodities, Gulf Minerals coordinates on-demand sourcing of specialized minerals and manufactured industrial products from China and regional suppliers, subject to specification verification and import compliance.",
    forms: "Custom per buyer specification",
    packagingOptions: "Containerized, Palletized, Bulk",
    moq: "Flexible per product & manufacturer",
    loadingPort: "China / GCC / International ports",
    imageUrl: "/images/minerals/hero-port.jpg",
    galleryImages: ["/images/minerals/hero-port.jpg"],
    sortOrder: 7,
    specs: [
      { parameter: "Product Identification", illustrativeRange: "Drawing, model number, link, or CAS/HS code", unit: "—", notes: "Provided by buyer in RFQ" },
      { parameter: "Compliance & Inspection", illustrativeRange: "Pre-shipment verification & import rule check", unit: "—", notes: "Confirmed prior to quotation" },
    ],
  },
];

async function main() {
  const email = process.env.ADMIN_EMAIL || "admin@example.com";
  const password = process.env.ADMIN_PASSWORD || "ChangeThisImmediately!123";
  const passwordHash = await bcrypt.hash(password, 12);

  await db.user.upsert({
    where: { email },
    update: { passwordHash, role: UserRole.ADMIN },
    create: {
      name: process.env.ADMIN_NAME || "Administrator",
      email,
      passwordHash,
      role: UserRole.ADMIN,
    },
  });

  for (const item of SEED_PRODUCTS) {
    const { specs, ...productData } = item;
    const product = await db.product.upsert({
      where: { slug: productData.slug },
      update: productData,
      create: productData,
    });

    const existingSpecs = await db.productSpecification.count({
      where: { productId: product.id },
    });
    if (existingSpecs === 0) {
      await db.productSpecification.createMany({
        data: specs.map((s, idx) => ({
          productId: product.id,
          parameter: s.parameter,
          illustrativeRange: s.illustrativeRange,
          unit: s.unit,
          dataSource: SpecDataSource.ILLUSTRATIVE_EXAMPLE,
          notes: s.notes,
          sortOrder: idx + 1,
        })),
      });
    }
  }

  console.log(`Admin ensured (${email}) and ${SEED_PRODUCTS.length} commodities seeded.`);
}

main().finally(() => db.$disconnect());
