import { companyConfig } from '../config/company.js';

export type ProductCategoryFilter =
  | 'All'
  | 'Minerals'
  | 'Industrial Commodities'
  | 'Fertilisers'
  | 'Petroleum Products'
  | 'Custom Requirements';

export type ProductSlug =
  | 'sulphur'
  | 'chrome-ore'
  | 'bitumen'
  | 'urea'
  | 'manganese-ore'
  | 'iron-ore'
  | 'other-minerals';

export interface ProductItem {
  slug: ProductSlug;
  name: string;
  categoryLabel: string;
  filterGroup: Exclude<ProductCategoryFilter, 'All'>;
  shortApplications: string;
  applications: string[];
  overview: string;
  image?: string;
  imageAlt: string;
  visualTone: 'gold' | 'navy' | 'charcoal' | 'steel' | 'slate' | 'rust' | 'copper';
  motifLabel: string;
  packagingOptions: string[];
  isCoreCommodity: boolean;
  enquiryMeta: {
    grades: string;
    specifications: string;
    packaging: string;
    origin: string;
    certificates: string;
    availability: string;
  };
  seoTitle: string;
  seoDescription: string;
}

export const PRODUCT_FILTER_CATEGORIES: ProductCategoryFilter[] = [
  'All',
  'Minerals',
  'Industrial Commodities',
  'Fertilisers',
  'Petroleum Products',
  'Custom Requirements',
];

export const products: ProductItem[] = [
  {
    slug: 'sulphur',
    name: 'Sulphur',
    categoryLabel: 'Industrial Commodity',
    filterGroup: 'Industrial Commodities',
    shortApplications: 'Fertilisers, chemical processing',
    applications: [
      'Fertiliser manufacturing and soil nutrients',
      'Industrial chemical processing',
      'Sulphuric acid feedstock',
      'General industrial supply requirements',
    ],
    overview:
      'Gulf Minerals coordinates international supply enquiries for industrial sulphur destined for fertiliser producers and chemical processing sectors. Requirements are assessed individually for grade, form, packaging and shipment coordination from Sohar, Oman and international supply channels.',
    image: companyConfig.assets.productSulphur,
    imageAlt: 'Bright yellow crystalline industrial sulphur granules and lumps on dark slate',
    visualTone: 'gold',
    motifLabel: 'Industrial Sulphur Supply',
    packagingOptions: ['Bulk', 'Jumbo Bags', 'Standard Bags', 'Containers'],
    isCoreCommodity: true,
    enquiryMeta: {
      grades: 'Available upon enquiry',
      specifications: 'Subject to confirmation',
      packaging: 'Customer preference — subject to confirmation',
      origin: 'Subject to confirmation',
      certificates: 'Available upon enquiry',
      availability: 'Subject to confirmation',
    },
    seoTitle: 'Sulphur Suppliers | Gulf Minerals International Trading LLC',
    seoDescription:
      'Sulphur supply enquiries for fertilisers and chemical processing. Coordinated international commodity trading from Sohar, Oman. Specifications available upon enquiry.',
  },
  {
    slug: 'chrome-ore',
    name: 'Chrome Ore',
    categoryLabel: 'Mineral',
    filterGroup: 'Minerals',
    shortApplications: 'Ferrochrome, stainless steel',
    applications: [
      'Ferrochrome smelting operations',
      'Stainless steel production',
      'Metallurgical processing',
      'Refractory and foundry applications',
    ],
    overview:
      'As an Oman-based mineral trading entity, Gulf Minerals facilitates requirement-based chrome ore enquiries for ferrochrome and stainless steel buyers. Technical specifications, packaging preferences and shipping terms are reviewed and confirmed commercially per order.',
    image: companyConfig.assets.productChromeOre,
    imageAlt: 'Raw dark metallic chrome ore rock specimens on cool limestone surface',
    visualTone: 'charcoal',
    motifLabel: 'Chrome Ore Mineral Supply',
    packagingOptions: ['Bulk', 'Jumbo Bags', 'Containers'],
    isCoreCommodity: true,
    enquiryMeta: {
      grades: 'Available upon enquiry',
      specifications: 'Subject to confirmation',
      packaging: 'Customer preference — subject to confirmation',
      origin: 'Subject to confirmation',
      certificates: 'Available upon enquiry',
      availability: 'Subject to confirmation',
    },
    seoTitle: 'Chrome Ore Suppliers | Gulf Minerals International Trading LLC',
    seoDescription:
      'Chrome ore mineral supply enquiries for ferrochrome and stainless steel production from Sohar, Oman. Grades and availability subject to confirmation.',
  },
  {
    slug: 'bitumen',
    name: 'Bitumen',
    categoryLabel: 'Petroleum Product',
    filterGroup: 'Petroleum Products',
    shortApplications: 'Roads, waterproofing, infrastructure',
    applications: [
      'Road construction and paving works',
      'Waterproofing membranes and sealing',
      'Civil infrastructure development',
      'Industrial coating requirements',
    ],
    overview:
      'Gulf Minerals supports commercial enquiries for bitumen serving road construction, waterproofing and civil infrastructure contractors. Packaging preferences—such as bulk, drums or containers—and delivery schedules are coordinated subject to supply confirmation.',
    image: companyConfig.assets.productBitumen,
    imageAlt: 'Raw black glossy industrial bitumen specimens on a pale concrete stone slab',
    visualTone: 'navy',
    motifLabel: 'Bitumen · Roads & Infrastructure',
    packagingOptions: ['Bulk', 'Drums', 'Containers'],
    isCoreCommodity: true,
    enquiryMeta: {
      grades: 'Available upon enquiry',
      specifications: 'Subject to confirmation',
      packaging: 'Customer preference — subject to confirmation',
      origin: 'Subject to confirmation',
      certificates: 'Available upon enquiry',
      availability: 'Subject to confirmation',
    },
    seoTitle: 'Bitumen Suppliers | Gulf Minerals International Trading LLC',
    seoDescription:
      'Bitumen trading and procurement enquiries for roads, waterproofing and infrastructure projects. Coordinated supply from Sohar, Oman.',
  },
  {
    slug: 'urea',
    name: 'Urea',
    categoryLabel: 'Fertiliser and Chemical',
    filterGroup: 'Fertilisers',
    shortApplications: 'Agriculture, industrial uses',
    applications: [
      'Agricultural crop nutrition',
      'Fertiliser blending operations',
      'Industrial chemical manufacturing',
      'Commercial bulk distribution enquiries',
    ],
    overview:
      'Gulf Minerals manages international trading and export enquiries for urea serving agricultural and industrial buyers. Each enquiry is reviewed around requested quantity, packaging format, destination port or inland delivery point, and commercial terms.',
    image: companyConfig.assets.productUrea,
    imageAlt: 'White spherical prilled urea fertiliser granules on dark textured slate stone',
    visualTone: 'steel',
    motifLabel: 'Urea · Fertiliser & Chemical',
    packagingOptions: ['Bulk', 'Jumbo Bags', 'Standard Bags', 'Containers'],
    isCoreCommodity: true,
    enquiryMeta: {
      grades: 'Available upon enquiry',
      specifications: 'Subject to confirmation',
      packaging: 'Customer preference — subject to confirmation',
      origin: 'Subject to confirmation',
      certificates: 'Available upon enquiry',
      availability: 'Subject to confirmation',
    },
    seoTitle: 'Urea Exporters | Gulf Minerals International Trading LLC',
    seoDescription:
      'Urea export and procurement enquiries for agriculture and industrial applications. Coordinated supply from Gulf Minerals in Sohar, Oman.',
  },
  {
    slug: 'manganese-ore',
    name: 'Manganese Ore',
    categoryLabel: 'Mineral',
    filterGroup: 'Minerals',
    shortApplications: 'Steel, metallurgical processing',
    applications: [
      'Steelmaking and alloy production',
      'Metallurgical furnace processing',
      'Ferromanganese feedstock enquiries',
      'Industrial mineral procurement',
    ],
    overview:
      'We handle requirement-led manganese ore supply enquiries for steel and metallurgical sector buyers. Specification requirements, inspection documentation, packaging preferences and commercial terms are confirmed upon enquiry.',
    image: companyConfig.assets.productManganeseOre,
    imageAlt: 'Raw dark metallic gunmetal manganese ore rock specimens on warm limestone',
    visualTone: 'slate',
    motifLabel: 'Manganese Ore · Steel & Metallurgy',
    packagingOptions: ['Bulk', 'Jumbo Bags', 'Containers'],
    isCoreCommodity: true,
    enquiryMeta: {
      grades: 'Available upon enquiry',
      specifications: 'Subject to confirmation',
      packaging: 'Customer preference — subject to confirmation',
      origin: 'Subject to confirmation',
      certificates: 'Available upon enquiry',
      availability: 'Subject to confirmation',
    },
    seoTitle: 'Manganese Ore Suppliers | Gulf Minerals International Trading LLC',
    seoDescription:
      'Manganese ore trading and procurement enquiries for steel and metallurgical processing from Sohar, Oman. Details available upon enquiry.',
  },
  {
    slug: 'iron-ore',
    name: 'Iron Ore',
    categoryLabel: 'Mineral',
    filterGroup: 'Minerals',
    shortApplications: 'Iron and steel production',
    applications: [
      'Iron and steel manufacturing',
      'Direct reduction and blast furnace enquiries',
      'Sintering and pelletising feedstock',
      'Regional and international bulk trading',
    ],
    overview:
      'Gulf Minerals coordinates iron ore trading enquiries for industrial steel producers and commodity buyers. Customer-specific sizing, quantity schedules, preferred ports and Incoterms preferences are evaluated individually before formal quotation.',
    image: companyConfig.assets.productIronOre,
    imageAlt: 'Raw deep rust-red and dark hematite iron ore rock specimens on pale limestone',
    visualTone: 'rust',
    motifLabel: 'Iron Ore · Iron & Steel',
    packagingOptions: ['Bulk', 'Jumbo Bags', 'Containers'],
    isCoreCommodity: true,
    enquiryMeta: {
      grades: 'Available upon enquiry',
      specifications: 'Subject to confirmation',
      packaging: 'Customer preference — subject to confirmation',
      origin: 'Subject to confirmation',
      certificates: 'Available upon enquiry',
      availability: 'Subject to confirmation',
    },
    seoTitle: 'Iron Ore Trading Company | Gulf Minerals International Trading LLC',
    seoDescription:
      'Iron ore trading and export enquiries for iron and steel production. Coordinated international supply from Sohar, Sultanate of Oman.',
  },
  {
    slug: 'other-minerals',
    name: 'Other Minerals',
    categoryLabel: 'Custom Supply',
    filterGroup: 'Custom Requirements',
    shortApplications: 'Customer-specific requirements',
    applications: [
      'Project-specific industrial minerals',
      'Non-standard bulk commodity procurement',
      'Recurring supply requirement evaluations',
      'International sourcing requests',
    ],
    overview:
      'Beyond our core commodities, Gulf Minerals welcomes enquiries for additional minerals and industrial materials tailored to buyer specifications. Share your target product, quantity, delivery destination and any reference sheets for review.',
    imageAlt: 'Illustration panel representing Other Minerals custom supply procurement',
    visualTone: 'copper',
    motifLabel: 'Custom Mineral Procurement',
    packagingOptions: ['Bulk', 'Jumbo Bags', 'Standard Bags', 'Drums', 'Containers'],
    isCoreCommodity: false,
    enquiryMeta: {
      grades: 'Available upon enquiry',
      specifications: 'Subject to confirmation',
      packaging: 'Customer preference — subject to confirmation',
      origin: 'Subject to confirmation',
      certificates: 'Available upon enquiry',
      availability: 'Subject to confirmation',
    },
    seoTitle: 'Custom Mineral Supply | Gulf Minerals International Trading LLC',
    seoDescription:
      'Submit custom mineral and industrial commodity procurement requirements to Gulf Minerals International Trading LLC in Sohar, Oman.',
  },
];

export function getProductBySlug(slug: string): ProductItem | undefined {
  return products.find((p) => p.slug === slug);
}

export function getRelatedProducts(slug: string, limit = 3): ProductItem[] {
  return products.filter((p) => p.isCoreCommodity && p.slug !== slug).slice(0, limit);
}
