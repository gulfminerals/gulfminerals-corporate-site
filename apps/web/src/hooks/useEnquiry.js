import { useState, useCallback } from 'react'
import { enquirySchema, CONSENT_VERSION } from '../lib/validation'

const initialForm = {
  fullName: '',
  businessEmail: '',
  phone: '',
  company: '',
  country: '',
  message: '',
  consentAccepted: false,
  website: '',
}

export function useEnquiry() {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle')
  const [serverMessage, setServerMessage] = useState('')
  const [correlationId, setCorrelationId] = useState('')

  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target
    const nextValue = type === 'checkbox' ? checked : value
    setForm((prev) => ({ ...prev, [name]: nextValue }))
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
  }, [errors])

  const validate = useCallback(() => {
    const result = enquirySchema.safeParse(form)
    if (!result.success) {
      const fieldErrors = {}
      result.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0]] = err.message
      })
      setErrors(fieldErrors)
      return false
    }
    setErrors({})
    return true
  }, [form])

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault()
    if (status === 'loading') return
    if (!validate()) return

    if (form.website) {
      setStatus('success')
      return
    }

    setStatus('loading')
    setServerMessage('')

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          businessEmail: form.businessEmail.trim().toLowerCase(),
          phone: form.phone?.trim() || null,
          company: form.company?.trim() || null,
          country: form.country.trim(),
          message: form.message.trim(),
          consentAccepted: form.consentAccepted,
          consentVersion: CONSENT_VERSION,
          website: form.website,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setStatus('error')
        setServerMessage(data.error || 'Something went wrong. Please try again.')
        if (data.fields) setErrors(data.fields)
        return
      }

      setStatus('success')
      setCorrelationId(data.correlationId || '')
      setServerMessage(
        data.message ||
          'Thank you. Your enquiry has been received. Our team will get back to you shortly.'
      )
      setForm(initialForm)
    } catch {
      setStatus('error')
      setServerMessage('Network error. Please check your connection and try again.')
    }
  }, [form, status, validate])

  const reset = useCallback(() => {
    setForm(initialForm)
    setErrors({})
    setStatus('idle')
    setServerMessage('')
    setCorrelationId('')
  }, [])

  return { form, errors, status, serverMessage, correlationId, handleChange, handleSubmit, reset }
}
