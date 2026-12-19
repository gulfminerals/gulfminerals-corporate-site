export const siteConfig = {
  name: process.env.APP_NAME || "Gulf Minerals",
  tagline: "International Sourcing & Commodity Trading",
  description:
    "Gulf Minerals supplies bulk minerals, industrial commodities, and on-demand China imports with coordinated sea, air, and road freight via Dubai for UAE and global buyers.",
  url: process.env.APP_URL || "http://localhost:3000",
  contact: {
    phone: process.env.CONTACT_PHONE || "+971 4 000 0000",
    email: process.env.CONTACT_EMAIL || "info@gulfminerals.com",
    salesEmail: process.env.SALES_EMAIL || process.env.CONTACT_EMAIL || "sales@gulfminerals.com",
    supportEmail: process.env.SUPPORT_EMAIL || "support@gulfminerals.com",
    website: process.env.CONTACT_WEBSITE || "gulfminerals.net",
    location: "Dubai, United Arab Emirates",
  },
  corridors: [
    {
      region: "Oman",
      role: "Mineral Origin & Regional Extraction",
      detail: "Direct access to mineral resources and regional export gateways.",
    },
    {
      region: "United Arab Emirates",
      role: "Dubai Commercial & Logistics Hub",
      detail: "Centralized quotation desk, port coordination, UAE distribution, and re-export.",
    },
    {
      region: "China",
      role: "On-Demand Manufacturing & Sourcing",
      detail: "Verified factory sourcing, specification checks, and export compliance.",
    },
  ],
  freightModes: [
    {
      mode: "Sea Freight",
      detail: "Bulk vessels, FCL/LCL containers, and port-to-port shipments to Jebel Ali & global ports.",
    },
    {
      mode: "Road Freight",
      detail: "Cross-border GCC trucking and inland UAE port-to-site delivery.",
    },
    {
      mode: "Air Freight",
      detail: "Urgent commercial samples, high-value industrial components, and priority cargo.",
    },
  ],
} as const;

export function bannerStyle(imagePath: string) {
  return {
    backgroundImage: `linear-gradient(120deg, rgba(11, 19, 30, 0.93) 38%, rgba(19, 32, 50, 0.80) 72%, rgba(200, 138, 46, 0.28) 100%), url('${imagePath}')`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  } as const;
}
