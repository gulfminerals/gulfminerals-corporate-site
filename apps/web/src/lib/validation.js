import { z } from 'zod'

export const CONSENT_VERSION = '2026-01-v1'

export const enquirySchema = z.object({
  fullName: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  businessEmail: z.string().trim().email('Please enter a valid email').max(150),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  company: z.string().trim().max(150).optional().or(z.literal('')),
  country: z.string().trim().min(2, 'Country is required').max(100),
  message: z.string().trim().min(15, 'Please provide more detail (at least 15 characters)').max(3000),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: 'Please confirm your consent to process this enquiry' }),
  }),
  website: z.string().max(0).optional().or(z.literal('')),
})
