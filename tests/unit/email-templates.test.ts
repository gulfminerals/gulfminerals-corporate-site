import { describe, it, expect } from 'vitest'
import {
  renderAdminNotification,
  renderLeadThankYou,
} from '@gulf-minerals/emails'
import { EMAIL_TEMPLATES } from '@gulf-minerals/shared'

describe('Phase 5: React Email server-side rendering & escaping', () => {
  it('renders AdminNotification HTML and plain text and escapes untrusted HTML', async () => {
    const rendered = await renderAdminNotification({
      fullName: 'Alice <script>alert(1)</script>',
      businessEmail: 'alice@example.com',
      phone: '+971500000000',
      company: 'Acme <b>Corp</b>',
      country: 'UAE',
      message: 'Need quote <img src=x onerror=alert(2)>',
      submittedAt: '2026-12-18T12:00:00.000Z',
      correlationId: 'corr-xyz',
    })

    expect(rendered.templateName).toBe('AdminNotification')
    expect(rendered.templateVersion).toBe(EMAIL_TEMPLATES.ADMIN_NOTIFICATION)
    expect(rendered.html).toContain('New Urgent Enquiry')
    expect(rendered.html).not.toContain('<script>alert(1)</script>')
    expect(rendered.html).not.toContain('<img src=x')
    expect(rendered.html).toContain('&lt;script&gt;')
    expect(rendered.text).toContain('NEW URGENT ENQUIRY')
    expect(rendered.text).toContain('corr-xyz')
  })

  it('renders LeadThankYou HTML and plain text with template version', async () => {
    const rendered = await renderLeadThankYou({
      fullName: 'Omar Al-Harbi',
      companyName: 'Gulf Minerals',
      websiteUrl: 'https://gulfminerals.com',
      correlationId: 'corr-999',
    })

    expect(rendered.templateName).toBe('LeadThankYou')
    expect(rendered.templateVersion).toBe(EMAIL_TEMPLATES.LEAD_THANK_YOU)
    expect(rendered.subject).toBe('Thank You for Contacting Gulf Minerals')
    expect(rendered.html).toContain('Omar Al-Harbi')
    expect(rendered.html).toContain('https://gulfminerals.com')
    expect(rendered.text).toContain('Omar Al-Harbi')
    expect(rendered.text).toContain('corr-999')
  })
})
