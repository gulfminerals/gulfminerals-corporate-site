import { companyConfig } from '../config/company.js';

export interface HeroSlide {
  id: string;
  headline: string;
  description: string;
  image: string;
  imageAlt: string;
  primaryCta: { label: string; to: string };
  secondaryCta: { label: string; to: string };
  indexLabel: string;
}

export const heroSlides: HeroSlide[] = [
  {
    id: 'minerals',
    indexLabel: '01 · Mineral Trading',
    headline: 'Oman-Based Mineral Trading. Worldwide Supply.',
    description:
      'Supplying essential minerals and industrial commodities to international markets through coordinated trading and procurement.',
    image: companyConfig.assets.heroMinerals,
    imageAlt: 'Bulk industrial mineral ores and yellow sulphur mounds at a coastal export terminal in Oman',
    primaryCta: { label: 'Explore Our Products', to: '/products' },
    secondaryCta: { label: 'Request a Quote', to: '/request-quote?type=minerals' },
  },
  {
    id: 'china-sourcing',
    indexLabel: '02 · Sourcing',
    headline: 'Your Sourcing Connection to China.',
    description:
      'Requirement-based product sourcing and procurement connecting your business with international supply opportunities.',
    image: companyConfig.assets.heroChinaSourcing,
    imageAlt: 'International container shipping terminal with gantry cranes and orderly container stacks',
    primaryCta: { label: 'Explore Sourcing', to: '/products#sourcing' },
    secondaryCta: { label: 'Submit Your Requirement', to: '/request-quote?type=china-sourcing' },
  },
];

export const howWeWorkSteps = [
  {
    step: '01',
    title: 'Submit Requirement',
    summary:
      'Share your commodity or sourcing requirement, preferred quantity, destination and delivery expectations through our structured quotation wizard.',
  },
  {
    step: '02',
    title: 'Requirement Assessment',
    summary:
      'Our team reviews product classification, packaging preferences, technical notes and commercial terms to clarify scope before sourcing.',
  },
  {
    step: '03',
    title: 'Sourcing and Availability Review',
    summary:
      'Requirements are evaluated across relevant international supply channels. Specifications, origins and availability remain subject to confirmation.',
  },
  {
    step: '04',
    title: 'Commercial Quotation',
    summary:
      'We prepare a clear commercial offer aligned with your stated requirements, preferred terms and agreed confirmation schedule.',
  },
  {
    step: '05',
    title: 'Order Confirmation',
    summary:
      'Once commercial terms, documentation and specifications are mutually confirmed, the order moves into formal procurement execution.',
  },
  {
    step: '06',
    title: 'Supply Execution & Handover',
    summary:
      'Procurement documentation and commercial milestones are coordinated clearly from source confirmation through order completion.',
  },
];

export const chinaSourcingCapabilities = [
  {
    title: 'Product Sourcing',
    description: 'Identifying suitable supply options aligned with your product brief and target use case.',
  },
  {
    title: 'Requirement-Based Procurement',
    description: 'Purchasing coordination structured around commercial specifications, quantities and timelines.',
  },
  {
    title: 'Supplier Coordination',
    description: 'Organising communication between buyer requirements and prospective manufacturing partners.',
  },
  {
    title: 'Custom and Bulk Enquiries',
    description: 'Handling project-specific volumes, tailored product configurations and recurring orders.',
  },
  {
    title: 'Import Coordination',
    description: 'Aligning commercial paperwork and order handovers for cross-border procurement workflows.',
  },
  {
    title: 'Specification Alignment',
    description: 'Confirming product details, packaging formats and commercial documentation before commitment.',
  },
];

export const whyGulfMinerals = [
  {
    id: 'international-sourcing',
    title: 'International Sourcing Capabilities',
    description: 'Connecting Oman-based commercial coordination with mineral and industrial supply markets worldwide.',
  },
  {
    id: 'flexible-procurement',
    title: 'Flexible Procurement Solutions',
    description: 'Structured to handle one-time commercial orders, project supplies and recurring enquiries.',
  },
  {
    id: 'transparent-terms',
    title: 'Transparent Commercial Terms',
    description: 'Every specification, packaging option and commercial condition is confirmed clearly in writing.',
  },
  {
    id: 'customer-specific',
    title: 'Customer-Specific Requirements',
    description: 'Every enquiry is evaluated against buyer preferences for grades, packaging and destination.',
  },
  {
    id: 'oman-office',
    title: 'Oman-Based Trading Office',
    description: 'Positioned in Sohar, North Al Batinah Governorate, Sultanate of Oman for clear regional presence.',
  },
  {
    id: 'coordinated-support',
    title: 'Coordinated Business Support',
    description: 'Clear, responsive communication from initial requirement assessment through commercial confirmation.',
  },
];

export const aboutContent = {
  vision:
    'To be a trusted international trading partner connecting global resources and procurement capabilities to evolving industrial requirements.',
  mission:
    'To deliver dependable commodity supply and tailored procurement solutions through transparent communication, coordinated execution and customer-focused business practices.',
  values: [
    {
      title: 'Integrity',
      description: 'Conducting every commercial conversation and commitment with honesty and transparency.',
    },
    {
      title: 'Reliability',
      description: 'Maintaining consistent follow-through from initial enquiry assessment to order completion.',
    },
    {
      title: 'Professionalism',
      description: 'Applying disciplined international trading standards across documentation and communication.',
    },
    {
      title: 'Accountability',
      description: 'Taking clear responsibility for coordinating requirements and keeping stakeholders informed.',
    },
    {
      title: 'Customer Focus',
      description: 'Shaping sourcing and packaging options around each buyer’s actual requirements.',
    },
    {
      title: 'Continuous Improvement',
      description: 'Refining procurement and coordination workflows to serve evolving industrial markets.',
    },
  ],
};

export const routeSeoMap: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Gulf Minerals | Mineral Suppliers & Exporters in Sohar, Oman',
    description:
      'Gulf Minerals International Trading LLC supplies sulphur, chrome ore, bitumen, urea, manganese ore and iron ore, with China product sourcing from Sohar, Oman.',
  },
  '/about-us': {
    title: 'About Us | Gulf Minerals International Trading LLC',
    description:
      'Learn about Gulf Minerals International Trading LLC in Sohar, Oman — the Oman-based trading entity of Terra Axis Group focused on mineral trading and international procurement.',
  },
  '/products': {
    title: 'Products & Sourcing | Gulf Minerals International Trading LLC',
    description:
      'Explore six core mineral commodities alongside requirement-based international product sourcing from Gulf Minerals in Sohar, Sultanate of Oman.',
  },
  '/china-sourcing': {
    title: 'Sourcing | Gulf Minerals International Trading LLC',
    description:
      'Requirement-based China product sourcing, supplier coordination and bulk procurement enquiries arranged through Gulf Minerals in Sohar, Oman.',
  },
  '/request-quote': {
    title: 'Request a Quote | Gulf Minerals International Trading LLC',
    description:
      'Submit a structured quotation enquiry for mineral trading or China product sourcing directly to Gulf Minerals International Trading LLC.',
  },
  '/contact-us': {
    title: 'Contact Us | Gulf Minerals International Trading LLC',
    description:
      'Contact Gulf Minerals International Trading LLC in North Al Batinah Governorate, Sohar, Sultanate of Oman for mineral supply, exports and procurement enquiries.',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | Gulf Minerals International Trading LLC',
    description:
      'Draft Privacy Policy describing how Gulf Minerals International Trading LLC handles enquiry details, essential cookies and business communications.',
  },
  '/terms-and-conditions': {
    title: 'Terms & Conditions | Gulf Minerals International Trading LLC',
    description:
      'Draft Terms and Conditions governing website use, non-binding enquiry information and commercial quotation procedures for Gulf Minerals International Trading LLC.',
  },
};
