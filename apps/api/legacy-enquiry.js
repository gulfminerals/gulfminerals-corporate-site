import { neon } from '@neondatabase/serverless'
import { Resend } from 'resend'
import { z } from 'zod'

const enquirySchema = z.object({
  fullName: z.string().min(2).max(100),
  businessEmail: z.string().email().max(150),
  phone: z.string().max(30).nullable().optional(),
  company: z.string().max(150).nullable().optional(),
  country: z.string().min(2).max(100),
  message: z.string().min(15).max(3000),
  website: z.string().max(0).optional().or(z.literal('')).or(z.null()),
})

const rateLimitMap = new Map()
const RATE_LIMIT_WINDOW = 15 * 60 * 1000
const RATE_LIMIT_MAX = 5

function checkRateLimit(ip) {
  const now = Date.now()
  const entry = rateLimitMap.get(ip) || { count: 0, start: now }
  if (now - entry.start > RATE_LIMIT_WINDOW) {
    entry.count = 1
    entry.start = now
    rateLimitMap.set(ip, entry)
    return true
  }
  if (entry.count >= RATE_LIMIT_MAX) return false
  entry.count += 1
  rateLimitMap.set(ip, entry)
  return true
}

function adminEmailHtml(data) {
  const rows = [
    ['Full Name', data.full_name],
    ['Email', data.business_email],
    ['Phone', data.phone || '—'],
    ['Company', data.company || '—'],
    ['Country', data.country],
    ['Submitted', new Date(data.created_at).toUTCString()],
  ]
  const rowsHtml = rows
    .map(
      ([l, v]) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #1A3A42;color:#2A9D8F;font-weight:600;width:130px;">${l}</td><td style="padding:8px 12px;border-bottom:1px solid #1A3A42;color:#F7F3EB;">${String(v).replace(/</g, '&lt;')}</td></tr>`
    )
    .join('')

  return `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#0B1C24;font-family:Arial,sans-serif;">
<div style="max-width:560px;margin:0 auto;padding:28px 20px;">
  <div style="text-align:center;margin-bottom:20px;">
    <span style="background:#2A9D8F;color:#0B1C24;font-weight:700;padding:8px 14px;border-radius:6px;letter-spacing:1px;font-size:13px;">GULF MINERALS</span>
  </div>
  <div style="height:2px;background:#2A9D8F;margin-bottom:24px;"></div>
  <h1 style="color:#F7F3EB;font-size:20px;margin:0 0 6px;">New Urgent Enquiry</h1>
  <p style="color:#5C6B73;font-size:13px;margin:0 0 20px;">Submitted via the coming-soon page.</p>
  <table style="width:100%;border-collapse:collapse;background:#12303A;border-radius:8px;overflow:hidden;">${rowsHtml}</table>
  <div style="margin-top:20px;padding:14px;background:#12303A;border-radius:8px;">
    <p style="color:#2A9D8F;font-weight:600;margin:0 0 6px;font-size:12px;">MESSAGE</p>
    <p style="color:#F7F3EB;margin:0;white-space:pre-wrap;font-size:14px;line-height:1.5;">${String(data.message).replace(/</g, '&lt;')}</p>
  </div>
  <p style="color:#5C6B73;font-size:11px;margin-top:28px;text-align:center;">Gulf Minerals · Coming Soon</p>
</div></body></html>`
}

function customerEmailHtml(name) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#0B1C24;font-family:Arial,sans-serif;">
<div style="max-width:520px;margin:0 auto;padding:36px 24px;">
  <div style="text-align:center;margin-bottom:24px;">
    <span style="background:#2A9D8F;color:#0B1C24;font-weight:700;padding:8px 14px;border-radius:6px;letter-spacing:1px;font-size:13px;">GULF MINERALS</span>
  </div>
  <div style="height:2px;background:#2A9D8F;margin-bottom:28px;"></div>
  <h1 style="color:#F7F3EB;font-size:20px;margin:0 0 14px;">Thank You for Your Enquiry</h1>
  <p style="color:#E8D5B7;font-size:15px;line-height:1.6;margin:0 0 14px;">Hello ${String(name).replace(/</g, '&lt;')},</p>
  <p style="color:#E8D5B7;font-size:15px;line-height:1.6;margin:0 0 14px;">
    Thank you for contacting Gulf Minerals. We have received your enquiry and our team will respond as soon as possible.
  </p>
  <p style="color:#E8D5B7;font-size:15px;line-height:1.6;margin:0 0 24px;">
    Our full website is currently under development. We appreciate your patience and interest.
  </p>
  <p style="color:#F7F3EB;font-size:14px;margin:0 0 2px;">Best regards,</p>
  <p style="color:#2A9D8F;font-weight:600;font-size:14px;margin:0;">Gulf Minerals</p>
  <div style="height:1px;background:#1A3A42;margin:32px 0 16px;"></div>
  <p style="color:#5C6B73;font-size:11px;text-align:center;margin:0;">This is an automated acknowledgement.</p>
</div></body></html>`
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', process.env.WEBSITE_URL || '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') return res.status(204).end()
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const ip =
    req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
    req.headers['x-real-ip'] ||
    'unknown'

  if (!checkRateLimit(ip)) {
    return res.status(429).json({ error: 'Too many requests. Please try again later.' })
  }

  let body
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
  } catch {
    return res.status(400).json({ error: 'Invalid JSON body' })
  }

  if (body.website) {
    return res.status(200).json({
      success: true,
      message: 'Thank you. Your enquiry has been received. Our team will get back to you shortly.',
    })
  }

  const parsed = enquirySchema.safeParse(body)
  if (!parsed.success) {
    const fields = {}
    parsed.error.errors.forEach((e) => {
      if (e.path[0]) fields[e.path[0]] = e.message
    })
    return res.status(400).json({ error: 'Validation failed', fields })
  }

  const data = parsed.data
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    console.error('DATABASE_URL is not configured')
    return res.status(500).json({ error: 'Server configuration error' })
  }

  const sql = neon(databaseUrl)
  let enquiry

  try {
    const rows = await sql`
      INSERT INTO enquiries (
        full_name, business_email, phone, company, country, message,
        admin_email_status, customer_email_status
      ) VALUES (
        ${data.fullName},
        ${data.businessEmail.toLowerCase()},
        ${data.phone || null},
        ${data.company || null},
        ${data.country},
        ${data.message},
        'pending',
        'pending'
      )
      RETURNING *
    `
    enquiry = rows[0]
  } catch (err) {
    console.error('Database insert error:', err)
    return res.status(500).json({ error: 'Failed to store enquiry. Please try again.' })
  }

  const resendKey = process.env.RESEND_API_KEY
  const adminEmail = process.env.ADMIN_EMAIL
  const fromEmail = process.env.FROM_EMAIL || 'onboarding@resend.dev'

  let adminStatus = 'skipped'
  let customerStatus = 'skipped'

  if (resendKey && adminEmail) {
    const resend = new Resend(resendKey)

    try {
      await resend.emails.send({
        from: `Gulf Minerals <${fromEmail}>`,
        to: adminEmail,
        subject: 'New Urgent Enquiry — Gulf Minerals',
        html: adminEmailHtml(enquiry),
      })
      adminStatus = 'sent'
    } catch (err) {
      console.error('Admin email failed:', err)
      adminStatus = 'failed'
    }

    try {
      await resend.emails.send({
        from: `Gulf Minerals <${fromEmail}>`,
        to: data.businessEmail,
        subject: 'Thank You for Contacting Gulf Minerals',
        html: customerEmailHtml(data.fullName),
      })
      customerStatus = 'sent'
    } catch (err) {
      console.error('Customer email failed:', err)
      customerStatus = 'failed'
    }

    try {
      await sql`
        UPDATE enquiries
        SET admin_email_status = ${adminStatus},
            customer_email_status = ${customerStatus}
        WHERE id = ${enquiry.id}
      `
    } catch (err) {
      console.error('Failed to update email statuses:', err)
    }
  }

  return res.status(200).json({
    success: true,
    message: 'Thank you. Your enquiry has been received. Our team will get back to you shortly.',
    id: enquiry.id,
  })
}
