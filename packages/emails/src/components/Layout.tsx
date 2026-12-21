import * as React from 'react'
import {
  Body,
  Container,
  Head,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components'

export interface EmailLayoutProps {
  previewText: string
  footerNote?: string
  children: React.ReactNode
}

export function EmailLayout({ previewText, footerNote, children }: EmailLayoutProps) {
  return (
    <Html>
      <Head />
      <Preview>{previewText}</Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>
          <Section style={styles.brandWrap}>
            <Text style={styles.brandBadge}>GULF MINERALS</Text>
          </Section>
          <Hr style={styles.accentDivider} />
          {children}
          <Hr style={styles.footerDivider} />
          <Text style={styles.footerText}>
            {footerNote ?? 'Gulf Minerals · Reliable Mineral Supply & Logistics'}
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

const styles = {
  body: {
    margin: 0,
    padding: 0,
    backgroundColor: '#0B1C24',
    fontFamily: 'Arial, Helvetica, sans-serif',
  },
  container: {
    maxWidth: '560px',
    margin: '0 auto',
    padding: '28px 20px',
  },
  brandWrap: {
    textAlign: 'center' as const,
    marginBottom: '20px',
  },
  brandBadge: {
    display: 'inline-block',
    backgroundColor: '#2A9D8F',
    color: '#0B1C24',
    fontWeight: 700,
    padding: '8px 14px',
    borderRadius: '6px',
    letterSpacing: '1px',
    fontSize: '13px',
    margin: 0,
  },
  accentDivider: {
    borderColor: '#2A9D8F',
    borderWidth: '2px',
    margin: '0 0 24px 0',
  },
  footerDivider: {
    borderColor: '#1A3A42',
    borderWidth: '1px',
    margin: '28px 0 16px 0',
  },
  footerText: {
    color: '#5C6B73',
    fontSize: '11px',
    textAlign: 'center' as const,
    margin: 0,
  },
}
