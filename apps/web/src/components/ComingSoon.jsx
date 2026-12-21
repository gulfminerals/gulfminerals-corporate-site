import { motion } from 'framer-motion'

export default function ComingSoon() {
  return (
    <div className="text-center max-w-2xl mx-auto">
      {/* Logo mark */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
        className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-deep border border-aqua/30 mb-8"
      >
        <svg viewBox="0 0 40 40" className="w-9 h-9" fill="none">
          <circle cx="20" cy="16" r="9" stroke="#2A9D8F" strokeWidth="1.8" />
          <circle cx="20" cy="16" r="3.5" fill="#2A9D8F" />
          <path d="M12 26 L20 32 L28 26" stroke="#E8D5B7" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        className="text-aqua text-sm font-medium tracking-[0.25em] uppercase mb-4"
      >
        Gulf Minerals
      </motion.p>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.25 }}
        className="text-4xl sm:text-5xl md:text-6xl font-bold text-pearl tracking-tight leading-tight"
      >
        We are coming soon
      </motion.h1>

      <motion.div
        initial={{ opacity: 0, scaleX: 0 }}
        animate={{ opacity: 1, scaleX: 1 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="mx-auto mt-6 h-0.5 w-20 bg-aqua-gradient rounded-full"
      />

      <motion.p
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.45 }}
        className="mt-6 text-base sm:text-lg text-sand/90 leading-relaxed max-w-md mx-auto"
      >
        Our website is under development. In case of any urgent business enquiries,
        please use the contact form below and our team will respond promptly.
      </motion.p>
    </div>
  )
}
