import { Loader2, CheckCircle2, AlertCircle, Mail } from 'lucide-react'
import { motion } from 'framer-motion'
import { useEnquiry } from '../hooks/useEnquiry'

export default function EnquiryForm() {
  const { form, errors, status, serverMessage, handleChange, handleSubmit, reset } = useEnquiry()

  if (status === 'success') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-deep/90 border border-aqua/30 rounded-2xl p-8 text-center shadow-2xl"
      >
        <CheckCircle2 className="mx-auto text-aqua mb-4" size={44} />
        <h3 className="text-xl font-semibold text-pearl mb-2">Enquiry Received</h3>
        <p className="text-sand/90 text-sm leading-relaxed mb-6">{serverMessage}</p>
        <button
          onClick={reset}
          className="text-aqua hover:text-sand text-sm font-medium transition-colors"
        >
          Send another enquiry
        </button>
      </motion.div>
    )
  }

  return (
    <div className="bg-deep/90 border border-slate/30 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-sm">
      <div className="flex items-center gap-2 mb-6">
        <Mail className="text-aqua" size={18} />
        <h2 className="text-lg font-semibold text-pearl">Urgent Enquiry</h2>
      </div>
      <p className="text-slate text-sm mb-6">
        For urgent business matters only. We will prioritise and respond as soon as possible.
      </p>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Honeypot */}
        <div className="absolute opacity-0 pointer-events-none h-0 overflow-hidden" aria-hidden="true">
          <input type="text" name="website" value={form.website} onChange={handleChange} tabIndex={-1} autoComplete="off" />
        </div>

        <div>
          <label htmlFor="fullName" className="label-field">
            Full Name <span className="text-aqua">*</span>
          </label>
          <input
            type="text"
            id="fullName"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            className={`input-field ${errors.fullName ? 'border-red-400' : ''}`}
            placeholder="Your full name"
            required
            autoComplete="name"
          />
          {errors.fullName && <p className="mt-1 text-xs text-red-400">{errors.fullName}</p>}
        </div>

        <div>
          <label htmlFor="businessEmail" className="label-field">
            Business Email <span className="text-aqua">*</span>
          </label>
          <input
            type="email"
            id="businessEmail"
            name="businessEmail"
            value={form.businessEmail}
            onChange={handleChange}
            className={`input-field ${errors.businessEmail ? 'border-red-400' : ''}`}
            placeholder="name@company.com"
            required
            autoComplete="email"
          />
          {errors.businessEmail && <p className="mt-1 text-xs text-red-400">{errors.businessEmail}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="phone" className="label-field">Phone</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              className="input-field"
              placeholder="+971 50 000 0000"
              autoComplete="tel"
            />
          </div>
          <div>
            <label htmlFor="company" className="label-field">Company</label>
            <input
              type="text"
              id="company"
              name="company"
              value={form.company}
              onChange={handleChange}
              className="input-field"
              placeholder="Company name"
              autoComplete="organization"
            />
          </div>
        </div>

        <div>
          <label htmlFor="country" className="label-field">
            Country <span className="text-aqua">*</span>
          </label>
          <input
            type="text"
            id="country"
            name="country"
            value={form.country}
            onChange={handleChange}
            className={`input-field ${errors.country ? 'border-red-400' : ''}`}
            placeholder="Country"
            required
            autoComplete="country-name"
          />
          {errors.country && <p className="mt-1 text-xs text-red-400">{errors.country}</p>}
        </div>

        <div>
          <label htmlFor="message" className="label-field">
            Message <span className="text-aqua">*</span>
          </label>
          <textarea
            id="message"
            name="message"
            value={form.message}
            onChange={handleChange}
            rows={4}
            className={`input-field resize-y min-h-[100px] ${errors.message ? 'border-red-400' : ''}`}
            placeholder="Briefly describe your enquiry..."
            required
          />
          {errors.message && <p className="mt-1 text-xs text-red-400">{errors.message}</p>}
        </div>

        <div>
          <label className="flex items-start gap-2.5 text-xs text-sand/90 cursor-pointer select-none">
            <input
              type="checkbox"
              name="consentAccepted"
              checked={Boolean(form.consentAccepted)}
              onChange={handleChange}
              className="mt-0.5 h-4 w-4 rounded border-teal/50 bg-abyss text-aqua focus:ring-aqua"
              required
            />
            <span>
              I consent to Gulf Minerals processing my enquiry details to respond to my request.{' '}
              <span className="text-aqua">*</span>
            </span>
          </label>
          {errors.consentAccepted && (
            <p className="mt-1 text-xs text-red-400">{errors.consentAccepted}</p>
          )}
        </div>

        {status === 'error' && serverMessage && (
          <div className="flex items-start gap-2 p-3 bg-red-900/30 border border-red-500/30 rounded-lg text-red-300 text-sm">
            <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
            <span>{serverMessage}</span>
          </div>
        )}

        <button type="submit" disabled={status === 'loading'} className="btn-primary w-full mt-2">
          {status === 'loading' ? (
            <>
              <Loader2 className="animate-spin" size={18} />
              Sending...
            </>
          ) : (
            'Submit Urgent Enquiry'
          )}
        </button>
      </form>
    </div>
  )
}
