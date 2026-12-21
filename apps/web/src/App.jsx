import { motion } from 'framer-motion'
import ComingSoon from './components/ComingSoon'
import EnquiryForm from './components/EnquiryForm'

export default function App() {
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden">
      {/* Background layers */}
      <div className="absolute inset-0 bg-ocean-gradient" />
      <div className="absolute inset-0"
        style={{
          backgroundImage: `url('https://images.pexels.com/photos/15032908/pexels-photo-15032908.jpeg?auto=compress&cs=tinysrgb&w=1600')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.35,
          mixBlendMode: 'overlay',
        }}
      />
      {/* Mineral crystal texture */}
      <div className="absolute inset-0 opacity-50"
        style={{
          backgroundImage: `radial-gradient(ellipse at 15% 30%, rgba(184,115,51,0.35) 0%, transparent 45%),
                            radial-gradient(ellipse at 85% 70%, rgba(42,157,143,0.3) 0%, transparent 50%),
                            linear-gradient(135deg, rgba(27,58,75,0.7) 0%, rgba(15,34,45,0.95) 100%)`,
        }}
      />

      {/* Subtle grid */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(247,243,235,0.5) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(247,243,235,0.5) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-12 md:py-16">
        <ComingSoon />
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="w-full max-w-lg mt-12 md:mt-16"
        >
          <EnquiryForm />
        </motion.div>
      </main>

      <footer className="relative z-10 py-6 text-center text-slate text-xs">
        © {new Date().getFullYear()} Gulf Minerals. All rights reserved.
      </footer>
    </div>
  )
}
