/**
 * Shared quotation & contact option lists used identically by BOTH frontend and server validation.
 */

export const REQUIREMENT_TYPES = [
  {
    id: 'minerals',
    title: 'Minerals & Commodity Trading',
    description: 'Sulphur, chrome ore, bitumen, urea, manganese ore, iron ore or custom minerals.',
  },
  {
    id: 'china-sourcing',
    title: 'Product Sourcing from China',
    description: 'Requirement-based product sourcing, supplier coordination and import arrangements.',
  },
  {
    id: 'other',
    title: 'Other Business Requirements',
    description: 'General procurement or tailored commercial enquiries.',
  },
] as const;

export type RequirementTypeId = (typeof REQUIREMENT_TYPES)[number]['id'];

export const RFQ_MINERAL_PRODUCTS = [
  'Sulphur',
  'Chrome Ore',
  'Bitumen',
  'Urea',
  'Manganese Ore',
  'Iron Ore',
  'Other Minerals',
  'Multiple Products',
] as const;

export const PRODUCT_PACKAGING_MAP: Record<string, string[]> = {
  Sulphur: ['Bulk', 'Jumbo Bags', 'Standard Bags', 'Containers', 'Other'],
  'Chrome Ore': ['Bulk', 'Jumbo Bags', 'Containers', 'Other'],
  'Manganese Ore': ['Bulk', 'Jumbo Bags', 'Containers', 'Other'],
  'Iron Ore': ['Bulk', 'Jumbo Bags', 'Containers', 'Other'],
  Bitumen: ['Bulk', 'Drums', 'Containers', 'Other'],
  Urea: ['Bulk', 'Jumbo Bags', 'Standard Bags', 'Containers', 'Other'],
  'Other Minerals': ['Bulk', 'Jumbo Bags', 'Standard Bags', 'Drums', 'Containers', 'Other'],
  'Multiple Products': ['Bulk', 'Jumbo Bags', 'Standard Bags', 'Drums', 'Containers', 'Other'],
};

export function getPackagingOptionsForProduct(productName: string): string[] {
  return (
    PRODUCT_PACKAGING_MAP[productName] ||
    PRODUCT_PACKAGING_MAP['Other Minerals']
  );
}

export const GRADE_OPTIONS = [
  'Customer-Specified Grade',
  'Standard Requirement',
  'Not Sure',
  'Other',
] as const;

export const UNIT_OPTIONS = [
  'Metric Tonnes',
  'Kilograms',
  'Containers',
  'Bags',
  'Other',
] as const;

export const PURCHASE_FREQUENCY_OPTIONS = [
  'One-Time',
  'Weekly',
  'Monthly',
  'Quarterly',
  'Annual Contract',
] as const;

export const REQUIRED_DELIVERY_OPTIONS = [
  'ASAP',
  '15 Days',
  '30 Days',
  '60 Days',
  'Flexible',
  'Select Date',
] as const;

export const CERTIFICATE_OPTIONS = [
  'Required',
  'Not Required',
  'To Be Discussed',
] as const;

export const FREIGHT_OPTIONS = [
  'Road',
  'Air',
  'Sea',
  'Supplier Recommendation',
  'Other',
] as const;

export const CHINA_SHIPPING_OPTIONS = ['Road', 'Air', 'Sea', 'Recommend'] as const;

export const ALL_COMMERCIAL_TERMS = [
  'EXW',
  'FCA',
  'FOB',
  'CFR',
  'CIF',
  'CPT',
  'CIP',
  'DAP',
  'DDP',
  'To Be Discussed',
] as const;

export const SEA_ONLY_TERMS = new Set(['FOB', 'CFR', 'CIF']);

export function getCommercialTermsForFreight(freightMethod: string): string[] {
  const allowSeaTerms =
    freightMethod === 'Sea' ||
    freightMethod === 'Supplier Recommendation' ||
    freightMethod === 'Other' ||
    !freightMethod;

  if (allowSeaTerms) {
    return [...ALL_COMMERCIAL_TERMS];
  }
  return ALL_COMMERCIAL_TERMS.filter((term) => !SEA_ONLY_TERMS.has(term));
}

export const CHINA_SOURCING_CATEGORIES = [
  'Industrial Machinery',
  'Construction Materials',
  'Electrical Equipment',
  'Electronics',
  'Mechanical Components',
  'Furniture and Interiors',
  'Hardware and Tools',
  'Packaging Materials',
  'Consumer Products',
  'Automotive Components',
  'Custom-Manufactured Products',
  'Other',
] as const;

export const YES_NO_NOT_SURE = ['Yes', 'No', 'Not Sure'] as const;
export const SAMPLE_OPTIONS = ['Yes', 'No', 'To Be Discussed'] as const;
export const CURRENCY_OPTIONS = ['AED', 'USD', 'CNY', 'OMR', 'EUR', 'Other'] as const;

export const OTHER_ENQUIRY_CATEGORIES = [
  'Custom Commodity Trading',
  'Strategic Supply Partnership',
  'Multi-Category Procurement',
  'Supplier Registration Enquiry',
  'Other Business Requirement',
] as const;

export const CUSTOMER_TYPES = ['Business', 'Individual'] as const;

export const PREFERRED_CONTACT_METHODS = ['Email', 'Telephone', 'WhatsApp'] as const;

export const CONTACT_ENQUIRY_TYPES = [
  'General Enquiry',
  'Mineral and Commodity Supply',
  'China Product Sourcing',
  'Business Partnership',
  'Supplier Registration Enquiry',
  'Existing Order Enquiry',
  'Feedback',
  'Other',
] as const;

export const UPLOAD_RULES = {
  allowedExtensions: ['.pdf', '.jpg', '.jpeg', '.png', '.webp', '.doc', '.docx', '.xls', '.xlsx'],
  allowedMimeTypes: [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ],
  maxFileSizeBytes: 10 * 1024 * 1024, // 10 MB
  maxFiles: 5,
  maxTotalBytes: 25 * 1024 * 1024, // 25 MB
  acceptString: '.pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx',
} as const;
