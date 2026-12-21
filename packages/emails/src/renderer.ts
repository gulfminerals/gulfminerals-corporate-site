import * as React from 'react'
import { render } from '@react-email/render'
import { EMAIL_TEMPLATES } from '@gulf-minerals/shared'
import { AdminNotification, type AdminNotificationProps } from './templates/AdminNotification'
import { LeadThankYou, type LeadThankYouProps } from './templates/LeadThankYou'

export interface RenderedTemplate {
  subject: string
  html: string
  text: string
  templateName: string
  templateVersion: string
}

export async function renderAdminNotification(
  props: AdminNotificationProps
): Promise<RenderedTemplate> {
  const element = React.createElement(AdminNotification, props)
  const [html, text] = await Promise.all([
    render(element),
    render(element, { plainText: true }),
  ])

  return {
    templateName: 'AdminNotification',
    templateVersion: EMAIL_TEMPLATES.ADMIN_NOTIFICATION,
    subject: `New Urgent Enquiry — ${props.fullName}`,
    html,
    text,
  }
}

export async function renderLeadThankYou(
  props: LeadThankYouProps
): Promise<RenderedTemplate> {
  const element = React.createElement(LeadThankYou, props)
  const [html, text] = await Promise.all([
    render(element),
    render(element, { plainText: true }),
  ])

  return {
    templateName: 'LeadThankYou',
    templateVersion: EMAIL_TEMPLATES.LEAD_THANK_YOU,
    subject: `Thank You for Contacting ${props.companyName}`,
    html,
    text,
  }
}
