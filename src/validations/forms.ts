import { z } from 'zod';
import {
  CHINA_SHIPPING_OPTIONS,
  CHINA_SOURCING_CATEGORIES,
  CONTACT_ENQUIRY_TYPES,
  CURRENCY_OPTIONS,
  CUSTOMER_TYPES,
  FREIGHT_OPTIONS,
  GRADE_OPTIONS,
  OTHER_ENQUIRY_CATEGORIES,
  PREFERRED_CONTACT_METHODS,
  PURCHASE_FREQUENCY_OPTIONS,
  REQUIRED_DELIVERY_OPTIONS,
  RFQ_MINERAL_PRODUCTS,
  SAMPLE_OPTIONS,
  UNIT_OPTIONS,
  UPLOAD_RULES,
  YES_NO_NOT_SURE,
  CERTIFICATE_OPTIONS,
  ALL_COMMERCIAL_TERMS,
  getCommercialTermsForFreight,
  getPackagingOptionsForProduct,
} from '../data/quotationOptions.js';

const optionalSafeUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'Enter a valid http:// or https:// URL.' },
  );

export const mineralLineSchema = z
  .object({
    id: z.string().min(1),
    product: z.enum(RFQ_MINERAL_PRODUCTS),
    customProductName: z.string().trim().max(150).optional().default(''),
    grade: z.enum(GRADE_OPTIONS),
    gradeOther: z.string().trim().max(150).optional().default(''),
    quantity: z.coerce
      .number({ message: 'Enter a numeric quantity.' })
      .positive('Quantity must be greater than zero.')
      .max(10_000_000, 'Please verify the entered quantity.'),
    unit: z.enum(UNIT_OPTIONS),
    unitOther: z.string().trim().max(80).optional().default(''),
    packaging: z.string().trim().min(1, 'Select a packaging preference.').max(80),
    packagingOther: z.string().trim().max(120).optional().default(''),
    purchaseFrequency: z.enum(PURCHASE_FREQUENCY_OPTIONS),
    requiredDelivery: z.enum(REQUIRED_DELIVERY_OPTIONS),
    requiredDeliveryDate: z.string().trim().max(30).optional().default(''),
    certificates: z.enum(CERTIFICATE_OPTIONS),
  })
  .superRefine((line, ctx) => {
    const allowedPkg = getPackagingOptionsForProduct(line.product);
    if (!allowedPkg.includes(line.packaging)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['packaging'],
        message: 'Selected packaging is not available for this product.',
      });
    }
    if ((line.product === 'Other Minerals' || line.product === 'Multiple Products') && !line.customProductName.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['customProductName'],
        message: 'Please specify the mineral or product names.',
      });
    }
    if (line.grade === 'Other' && !line.gradeOther.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['gradeOther'],
        message: 'Please specify your grade requirement.',
      });
    }
    if (line.unit === 'Other' && !line.unitOther.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['unitOther'],
        message: 'Please specify the unit.',
      });
    }
    if (line.packaging === 'Other' && !line.packagingOther.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['packagingOther'],
        message: 'Please specify the packaging preference.',
      });
    }
    if (line.requiredDelivery === 'Select Date' && !line.requiredDeliveryDate.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['requiredDeliveryDate'],
        message: 'Select a target delivery date.',
      });
    }
  });

export const chinaLineSchema = z
  .object({
    id: z.string().min(1),
    productName: z.string().trim().min(2, 'Enter the product name.').max(160),
    quantity: z.coerce
      .number({ message: 'Enter a numeric quantity.' })
      .positive('Quantity must be greater than zero.')
      .max(10_000_000, 'Please verify the entered quantity.'),
    unit: z.enum(UNIT_OPTIONS),
    unitOther: z.string().trim().max(80).optional().default(''),
    preferredBrand: z.string().trim().max(120).optional().default(''),
    customisation: z.enum(YES_NO_NOT_SURE),
    sampleRequired: z.enum(SAMPLE_OPTIONS),
    targetBudget: z.string().trim().max(60).optional().default(''),
    currency: z.enum(CURRENCY_OPTIONS).optional().default('USD'),
    currencyOther: z.string().trim().max(40).optional().default(''),
    referenceUrl: optionalSafeUrlSchema.optional().default(''),
  })
  .superRefine((line, ctx) => {
    if (line.unit === 'Other' && !line.unitOther.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['unitOther'],
        message: 'Please specify the unit.',
      });
    }
    if (line.targetBudget && line.currency === 'Other' && !line.currencyOther.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['currencyOther'],
        message: 'Please specify the currency.',
      });
    }
  });

export const customerDetailsSchema = z
  .object({
    customerType: z.enum(CUSTOMER_TYPES),
    fullName: z.string().trim().min(2, 'Enter your full name.').max(120),
    companyName: z.string().trim().max(160).optional().default(''),
    email: z.string().trim().email('Enter a valid email address.').max(160),
    countryCode: z.string().trim().min(1, 'Select a country code.').max(12),
    mobileNumber: z
      .string()
      .trim()
      .min(6, 'Enter a valid mobile number.')
      .max(25)
      .regex(/^[0-9\s\-()+]+$/, 'Enter digits and standard separators only.'),
    country: z.string().trim().min(2, 'Select your country.').max(100),
    city: z.string().trim().min(2, 'Enter your city.').max(100),
    preferredContactMethod: z.enum(PREFERRED_CONTACT_METHODS),
    remarks: z.string().trim().max(2000).optional().default(''),
    privacyConsent: z.literal(true, {
      message: 'You must accept the Privacy Policy to submit.',
    }),
  })
  .superRefine((cust, ctx) => {
    if (cust.customerType === 'Business' && !cust.companyName.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['companyName'],
        message: 'Company name is required for business enquiries.',
      });
    }
  });

export const mineralsShippingSchema = z
  .object({
    destinationCountry: z.string().trim().min(2, 'Select destination country.').max(100),
    destinationCity: z.string().trim().min(2, 'Enter destination city.').max(100),
    destinationPort: z.string().trim().max(140).optional().default(''),
    preferredOrigin: z.string().trim().min(2, 'Select preferred origin or Supplier Recommendation.').max(120),
    preferredOriginOther: z.string().trim().max(120).optional().default(''),
    preferredFreight: z.enum(FREIGHT_OPTIONS),
    preferredFreightOther: z.string().trim().max(100).optional().default(''),
    commercialTerm: z.enum(ALL_COMMERCIAL_TERMS),
    namedPlace: z.string().trim().max(140).optional().default(''),
  })
  .superRefine((ship, ctx) => {
    const validTerms = getCommercialTermsForFreight(ship.preferredFreight);
    if (!validTerms.includes(ship.commercialTerm)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['commercialTerm'],
        message: 'FOB, CFR and CIF apply only to Sea, Supplier Recommendation or Other freight.',
      });
    }
    if (ship.preferredFreight === 'Other' && !ship.preferredFreightOther.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['preferredFreightOther'],
        message: 'Please specify the preferred freight option.',
      });
    }
    if (ship.preferredOrigin === 'Other' && !ship.preferredOriginOther.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['preferredOriginOther'],
        message: 'Please specify the preferred origin country.',
      });
    }
  });

export const chinaDeliverySchema = z.object({
  destinationCountry: z.string().trim().min(2, 'Select destination country.').max(100),
  destinationCity: z.string().trim().min(2, 'Enter destination city.').max(100),
  preferredShippingMethod: z.enum(CHINA_SHIPPING_OPTIONS),
  requiredDate: z.string().trim().max(30).optional().default(''),
  purchaseFrequency: z.enum(PURCHASE_FREQUENCY_OPTIONS),
  additionalRequirements: z.string().trim().max(2000).optional().default(''),
});

export const otherRequirementSchema = z.object({
  enquiryCategory: z.enum(OTHER_ENQUIRY_CATEGORIES),
  subject: z.string().trim().min(3, 'Enter a concise subject.').max(180),
  description: z.string().trim().min(10, 'Provide a brief description of your requirement.').max(3000),
  estimatedQuantity: z.string().trim().max(160).optional().default(''),
  location: z.string().trim().min(2, 'Enter the relevant location.').max(160),
  expectedTimeline: z.string().trim().min(2, 'Enter the expected timeline.').max(120),
  remarks: z.string().trim().max(2000).optional().default(''),
});

export const quotationPayloadSchema = z.object({
  requirementType: z.enum(['minerals', 'china-sourcing', 'other']),
  minerals: z
    .object({
      lines: z.array(mineralLineSchema).min(1).max(20),
      shipping: mineralsShippingSchema,
    })
    .optional(),
  chinaSourcing: z
    .object({
      categories: z.array(z.enum(CHINA_SOURCING_CATEGORIES)).min(1, 'Select at least one category.').max(12),
      otherCategoryText: z.string().trim().max(140).optional().default(''),
      lines: z.array(chinaLineSchema).min(1).max(20),
      delivery: chinaDeliverySchema,
    })
    .optional(),
  otherRequirement: otherRequirementSchema.optional(),
  customer: customerDetailsSchema,
  website: z.string().max(0).optional().default(''), // Honeypot
  formStartedAt: z.number().int().positive(),
}).superRefine((payload, ctx) => {
  if (payload.requirementType === 'minerals' && !payload.minerals) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['minerals'],
      message: 'Mineral trading details are required.',
    });
  }
  if (payload.requirementType === 'china-sourcing' && !payload.chinaSourcing) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['chinaSourcing'],
      message: 'China sourcing details are required.',
    });
  }
  if (payload.requirementType === 'other' && !payload.otherRequirement) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['otherRequirement'],
      message: 'Requirement details are required.',
    });
  }
});

export const contactPayloadSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name.').max(120),
  companyName: z.string().trim().max(160).optional().default(''),
  email: z.string().trim().email('Enter a valid email address.').max(160),
  countryCode: z.string().trim().min(1, 'Select a country code.').max(12),
  mobileNumber: z
    .string()
    .trim()
    .min(6, 'Enter a valid mobile number.')
    .max(25)
    .regex(/^[0-9\s\-()+]+$/, 'Enter digits and standard separators only.'),
  country: z.string().trim().min(2, 'Select your country.').max(100),
  enquiryType: z.enum(CONTACT_ENQUIRY_TYPES),
  subject: z.string().trim().min(3, 'Enter a subject.').max(180),
  message: z.string().trim().min(10, 'Enter your enquiry message (at least 10 characters).').max(3000),
  privacyConsent: z.literal(true, {
    message: 'You must accept the Privacy Policy to submit.',
  }),
  website: z.string().max(0).optional().default(''), // Honeypot
  formStartedAt: z.number().int().positive(),
});

export type QuotationPayload = z.infer<typeof quotationPayloadSchema>;
export type ContactPayload = z.infer<typeof contactPayloadSchema>;

export function validateSelectedFiles(
  existingFiles: File[],
  incomingFiles: File[],
): { accepted: File[]; errors: string[] } {
  const errors: string[] = [];
  const accepted: File[] = [...existingFiles];
  let totalSize = existingFiles.reduce((acc, f) => acc + f.size, 0);

  for (const file of incomingFiles) {
    if (accepted.length >= UPLOAD_RULES.maxFiles) {
      errors.push(`Maximum ${UPLOAD_RULES.maxFiles} files allowed.`);
      break;
    }
    const lowerName = file.name.toLowerCase();
    const hasAllowedExt = UPLOAD_RULES.allowedExtensions.some((ext) => lowerName.endsWith(ext));
    if (!hasAllowedExt) {
      errors.push(`"${file.name}" is not a supported file type.`);
      continue;
    }
    if (file.size > UPLOAD_RULES.maxFileSizeBytes) {
      errors.push(`"${file.name}" exceeds the 10 MB per-file limit.`);
      continue;
    }
    if (totalSize + file.size > UPLOAD_RULES.maxTotalBytes) {
      errors.push(`Adding "${file.name}" exceeds the 25 MB total upload limit.`);
      continue;
    }
    if (accepted.some((f) => f.name === file.name && f.size === file.size)) {
      continue;
    }
    accepted.push(file);
    totalSize += file.size;
  }

  return { accepted, errors };
}
