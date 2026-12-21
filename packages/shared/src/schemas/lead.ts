import { z } from 'zod'
import { CONSENT_VERSION } from '../constants'

export const leadSubmissionSchema = z.object({
  fullName: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  businessEmail: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid business email')
    .max(150),
  phone: z.string().trim().max(30).nullable().optional().or(z.literal('')),
  company: z.string().trim().max(150).nullable().optional().or(z.literal('')),
  country: z.string().trim().min(2, 'Country is required').max(100),
  message: z
    .string()
    .trim()
    .min(15, 'Please provide more detail (at least 15 characters)')
    .max(3000),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: 'Please confirm your consent to process this enquiry' }),
  }),
  consentVersion: z.string().trim().min(1).max(40).default(CONSENT_VERSION),
  turnstileToken: z.string().trim().optional(),
  website: z.string().max(0).optional().or(z.literal('')).or(z.null()),
})

export type LeadSubmissionInput = z.infer<typeof leadSubmissionSchema>

export const leadCreatedPayloadSchema = z.object({
  leadId: z.string().uuid(),
  correlationId: z.string().uuid(),
  fullName: z.string(),
  businessEmail: z.string().email(),
  phone: z.string().nullable(),
  company: z.string().nullable(),
  country: z.string(),
  message: z.string(),
  consentVersion: z.string(),
  consentGivenAt: z.string(),
  submittedAt: z.string(),
})

export type LeadCreatedPayload = z.infer<typeof leadCreatedPayloadSchema>
