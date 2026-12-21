import * as React from 'react'
import { Heading, Section, Text } from '@react-email/components'
import { EmailLayout } from '../components/Layout'
import { EmailButton } from '../components/Button'

export interface AdminNotificationProps {
  fullName: string
  businessEmail: string
  phone: string | null
  company: string | null
  country: string
  message: string
  submittedAt: string
  correlationId: string
}

export function AdminNotification({
  fullName,
  businessEmail,
  phone,
  company,
  country,
  message,
  submittedAt,
  correlationId,
}: AdminNotificationProps) {
  const rows = [
    { label: 'Full Name', value: fullName },
    { label: 'Email', value: businessEmail },
    { label: 'Phone', value: phone || '—' },
    { label: 'Company', value: company || '—' },
    { label: 'Country', value: country },
    { label: 'Submitted', value: new Date(submittedAt).toUTCString() },
    { label: 'Reference', value: correlationId },
  ]

  return (
    <EmailLayout
      previewText={`New urgent enquiry from ${fullName} (${country})`}
      footerNote="Gulf Minerals · Internal Lead Notification"
    >
      <Heading as="h1" style={styles.heading}>
        New Urgent Enquiry
      </Heading>
      <Text style={styles.subtext}>Submitted via the Gulf Minerals website.</Text>

      <Section style={styles.card}>
        <table style={styles.table}>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label}>
                <td style={styles.labelCell}>{row.label}</td>
                <td style={styles.valueCell}>{row.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section style={styles.messageCard}>
        <Text style={styles.messageLabel}>MESSAGE</Text>
        <Text style={styles.messageBody}>{message}</Text>
      </Section>

      <Section style={styles.ctaWrap}>
        <EmailButton href={`mailto:${businessEmail}`} label={`Reply to ${fullName}`} />
      </Section>
    </EmailLayout>
  )
}

const styles = {
  heading: {
    color: '#F7F3EB',
    fontSize: '20px',
    margin: '0 0 6px 0',
  },
  subtext: {
    color: '#5C6B73',
    fontSize: '13px',
    margin: '0 0 20px 0',
  },
  card: {
    backgroundColor: '#12303A',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse' as const,
  },
  labelCell: {
    padding: '8px 12px',
    borderBottom: '1px solid #1A3A42',
    color: '#2A9D8F',
    fontWeight: 600,
    fontSize: '13px',
    width: '130px',
  },
  valueCell: {
    padding: '8px 12px',
    borderBottom: '1px solid #1A3A42',
    color: '#F7F3EB',
    fontSize: '13px',
  },
  messageCard: {
    marginTop: '20px',
    padding: '14px',
    backgroundColor: '#12303A',
    borderRadius: '8px',
  },
  messageLabel: {
    color: '#2A9D8F',
    fontWeight: 600,
    margin: '0 0 6px 0',
    fontSize: '12px',
  },
  messageBody: {
    color: '#F7F3EB',
    margin: 0,
    whiteSpace: 'pre-wrap' as const,
    fontSize: '14px',
    lineHeight: '1.5',
  },
  ctaWrap: {
    marginTop: '20px',
    textAlign: 'center' as const,
  },
}
