import * as React from 'react'
import { Button as ReactEmailButton } from '@react-email/components'

export interface EmailButtonProps {
  href: string
  label: string
}

export function EmailButton({ href, label }: EmailButtonProps) {
  return (
    <ReactEmailButton href={href} style={styles.button}>
      {label}
    </ReactEmailButton>
  )
}

const styles = {
  button: {
    backgroundColor: '#2A9D8F',
    color: '#0B1C24',
    fontWeight: 700,
    fontSize: '14px',
    padding: '12px 22px',
    borderRadius: '6px',
    textDecoration: 'none',
    display: 'inline-block',
  },
}
