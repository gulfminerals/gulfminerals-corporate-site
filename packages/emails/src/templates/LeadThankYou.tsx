import * as React from 'react'
import { Heading, Section, Text } from '@react-email/components'
import { EmailLayout } from '../components/Layout'
import { EmailButton } from '../components/Button'

export interface LeadThankYouProps {
  fullName: string
  companyName: string
  websiteUrl: string
  correlationId: string
}

export function LeadThankYou({
  fullName,
  companyName,
  websiteUrl,
  correlationId,
}: LeadThankYouProps) {
  return (
    <EmailLayout
      previewText={`Thank you for contacting ${companyName}`}
      footerNote="This is an automated acknowledgement."
    >
      <Heading as="h1" style={styles.heading}>
        Thank You for Your Enquiry
      </Heading>
      <Text style={styles.paragraph}>Hello {fullName},</Text>
      <Text style={styles.paragraph}>
        Thank you for contacting {companyName}. We have received your enquiry and our team will
        respond as soon as possible.
      </Text>
      <Text style={styles.paragraph}>
        Our full website is currently under development. We appreciate your patience and interest.
      </Text>

      <Section style={styles.ctaWrap}>
        <EmailButton href={websiteUrl} label={`Visit ${companyName}`} />
      </Section>

      <Text style={styles.signoff}>Best regards,</Text>
      <Text style={styles.brandSignoff}>{companyName}</Text>
      <Text style={styles.refText}>Reference ID: {correlationId}</Text>
    </EmailLayout>
  )
}

const styles = {
  heading: {
    color: '#F7F3EB',
    fontSize: '20px',
    margin: '0 0 14px 0',
  },
  paragraph: {
    color: '#E8D5B7',
    fontSize: '15px',
    lineHeight: '1.6',
    margin: '0 0 14px 0',
  },
  ctaWrap: {
    margin: '20px 0 24px 0',
  },
  signoff: {
    color: '#F7F3EB',
    fontSize: '14px',
    margin: '0 0 2px 0',
  },
  brandSignoff: {
    color: '#2A9D8F',
    fontWeight: 600,
    fontSize: '14px',
    margin: '0 0 16px 0',
  },
  refText: {
    color: '#5C6B73',
    fontSize: '11px',
    margin: 0,
  },
}
