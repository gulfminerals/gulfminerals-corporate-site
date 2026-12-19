import { z } from "zod";

export const rfqSchema = z.object({
  businessUnit: z.string().trim().min(2).max(80).default("Gulf Minerals"),
  enquiryType: z.string().trim().min(2).max(80).default("Bulk Quotation"),
  product: z.string().trim().min(2, "Please specify the product or commodity.").max(180),
  grade: z.string().trim().max(120).optional().default(""),
  purchaseFrequency: z.string().trim().max(120).optional().default(""),
  specifications: z
    .string()
    .trim()
    .max(5000)
    .optional()
    .default(""),
  quantity: z.string().trim().min(1, "Please specify the quantity or tonnage.").max(100),
  destination: z.string().trim().min(2, "Please specify the destination or discharge port.").max(180),
  loadingPort: z.string().trim().max(120).optional().default(""),
  originCountry: z.string().trim().max(120).optional().default(""),
  packaging: z.string().trim().max(180).optional().default(""),
  requiredDate: z.string().trim().max(50).optional().default(""),
  incoterms: z.string().trim().max(50).optional().default(""),
  message: z.string().trim().max(5000).optional().default(""),
  contactName: z.string().trim().min(2, "Please enter your full name.").max(120),
  contactEmail: z.string().trim().email("Please enter a valid business email.").max(180),
  contactPhone: z.string().trim().max(50).optional().default(""),
  company: z.string().trim().max(180).optional().default(""),
  source: z.enum(["simple_quote", "advanced_rfq"]).optional().default("advanced_rfq"),
  website: z.string().max(0).optional().default(""),
});

export const ticketSchema = z.object({
  subject: z.string().trim().min(4, "Subject must be at least 4 characters.").max(180),
  category: z.string().trim().min(2).max(80),
  message: z.string().trim().min(10, "Please describe your request in at least 10 characters.").max(5000),
  contactName: z.string().trim().min(2, "Please enter your name.").max(120),
  contactEmail: z.string().trim().email("Please enter a valid email address.").max(180),
  website: z.string().max(0).optional().default(""),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(180),
  password: z.string().min(1, "Please enter your password.").max(200),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(120),
  company: z.string().trim().max(180).optional().default(""),
  email: z.string().trim().email("Please enter a valid business email.").max(180),
  phone: z.string().trim().max(50).optional().default(""),
  password: z.string().min(12, "Password must be at least 12 characters.").max(200),
  website: z.string().max(0).optional().default(""),
});

export const supplierRegisterSchema = z.object({
  companyName: z.string().trim().min(2, "Company name is required.").max(180),
  contactName: z.string().trim().min(2, "Contact name is required.").max(120),
  contactEmail: z.string().trim().email("Valid business email is required.").max(180),
  contactPhone: z.string().trim().max(50).optional().default(""),
  country: z.string().trim().min(2, "Country / origin is required.").max(100),
  productsOffered: z.string().trim().min(2, "List products or minerals supplied.").max(1000),
  originPorts: z.string().trim().max(300).optional().default(""),
  capacityNotes: z.string().trim().max(2000).optional().default(""),
  website: z.string().max(0).optional().default(""),
});

export const adminSupplierUpdateSchema = z.object({
  status: z.enum(["PENDING", "UNDER_REVIEW", "APPROVED", "REJECTED"]),
  reviewNotes: z.string().trim().max(2000).optional().nullable(),
});

export const adminRfqUpdateSchema = z.object({
  status: z.enum(["NEW", "QUALIFIED", "QUOTED", "NEGOTIATION", "WON", "LOST"]),
  quotedAmount: z.string().trim().max(80).optional().nullable(),
  currency: z.string().trim().min(3).max(10).optional().nullable(),
  internalNotes: z.string().trim().max(5000).optional().nullable(),
  assignedToId: z.string().trim().optional().nullable(),
});

export const adminTicketUpdateSchema = z.object({
  status: z.enum(["OPEN", "IN_PROGRESS", "WAITING_CUSTOMER", "RESOLVED", "CLOSED"]),
  priority: z.enum(["LOW", "NORMAL", "HIGH", "URGENT"]),
  assignedToId: z.string().trim().optional().nullable(),
});

export const ticketReplySchema = z.object({
  message: z.string().trim().min(2, "Reply cannot be empty.").max(5000),
  internal: z.boolean().optional().default(false),
});

export const adminUserUpdateSchema = z.object({
  role: z.enum(["ADMIN", "SALES", "SUPPORT", "CUSTOMER"]),
});

export const accountUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  company: z.string().trim().max(180).optional().default(""),
  phone: z.string().trim().max(50).optional().default(""),
});

export const adminProductSchema = z.object({
  slug: z.string().trim().min(2).max(100).regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2).max(120),
  formula: z.string().trim().min(1).max(40),
  category: z.string().trim().min(2).max(80),
  summary: z.string().trim().min(10).max(500),
  description: z.string().trim().min(10).max(4000),
  forms: z.string().trim().min(2).max(300),
  packagingOptions: z.string().trim().min(2).max(300),
  moq: z.string().trim().min(2).max(200),
  loadingPort: z.string().trim().max(180).optional().default(""),
  imageUrl: z.string().trim().min(2).max(300).default("/images/minerals/hero-port.png"),
  isActive: z.boolean().optional().default(true),
});

export const adminProductSpecSchema = z.object({
  parameter: z.string().trim().min(1).max(120),
  illustrativeRange: z.string().trim().min(1).max(200),
  unit: z.string().trim().max(40).optional().default(""),
  dataSource: z.enum(["ILLUSTRATIVE_EXAMPLE", "VERIFIED_SUPPLIER"]).default("ILLUSTRATIVE_EXAMPLE"),
  notes: z.string().trim().max(300).optional().default(""),
});

export const adminOrderCreateSchema = z.object({
  rfqId: z.string().trim().optional().nullable(),
  customerEmail: z.string().trim().email().max(180),
  customerName: z.string().trim().min(2).max(120),
  company: z.string().trim().max(180).optional().default(""),
  product: z.string().trim().min(2).max(180),
  quantity: z.string().trim().min(1).max(120),
  totalAmount: z.string().trim().max(80).optional().default(""),
  currency: z.string().trim().min(3).max(10).default("USD"),
  incoterms: z.string().trim().max(40).optional().default(""),
  loadingPort: z.string().trim().max(120).optional().default(""),
  dischargePort: z.string().trim().min(2).max(120),
  vesselOrCarrier: z.string().trim().max(120).optional().default(""),
  trackingNumber: z.string().trim().max(120).optional().default(""),
  etaDate: z.string().trim().max(50).optional().default(""),
});

export const adminOrderUpdateSchema = z.object({
  status: z.enum([
    "CONFIRMED",
    "SOURCING",
    "LOADING",
    "IN_TRANSIT",
    "CUSTOMS_CLEARANCE",
    "DELIVERED",
    "CANCELLED",
  ]),
  vesselOrCarrier: z.string().trim().max(120).optional().nullable(),
  trackingNumber: z.string().trim().max(120).optional().nullable(),
  etaDate: z.string().trim().max(50).optional().nullable(),
  location: z.string().trim().min(2, "Location is required for shipment event.").max(180),
  notes: z.string().trim().max(1000).optional().default(""),
});
