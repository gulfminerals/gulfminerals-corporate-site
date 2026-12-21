import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { companyConfig } from '../../config/company';
import { useRfqModal } from '../../context/RfqModalContext';

const GALLERY_PANELS = [
  {
    to: '/products/chrome-ore',
    image: companyConfig.assets.productChromeOre,
    alt: 'Raw dark metallic chrome ore rock specimens on cool limestone surface',
    eyebrow: 'Core Commodity',
    title: 'Chrome Ore & Minerals',
    colClass: 'md:col-span-3',
  },
  {
    to: '/products',
    image: companyConfig.assets.heroMinerals,
    alt: 'Bulk mineral ores and yellow sulphur mounds at a coastal export terminal in Oman',
    eyebrow: 'Oman Trading Hub',
    title: 'Mineral Supply & Exports',
    colClass: 'md:col-span-6',
  },
  {
    to: '/products#sourcing',
    image: companyConfig.assets.heroChinaSourcing,
    alt: 'International container terminal with gantry cranes for China product sourcing',
    eyebrow: 'Procurement',
    title: 'Product Sourcing',
    colClass: 'md:col-span-3',
  },
];

export function HeroCarousel() {
  const reducedMotion = useReducedMotion();
  const { openRfq } = useRfqModal();

  return (
    <section
      aria-label="Gulf Minerals homepage showcase"
      className="bg-white border-b border-[#E2E6EC] spatial-dots pt-8 sm:pt-9 lg:pt-10 pb-8 sm:pb-10 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Centered Monumental Daylight Typography */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-5xl mx-auto mb-6 sm:mb-8"
        >
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-[#8A5F0E] mb-3">
            Sohar, Sultanate of Oman · Mineral Trading &amp; Sourcing
          </p>

          <h1
            className="font-display font-extrabold text-[#0B1220] tracking-[-0.04em] leading-[1.04] mb-3.5"
            style={{ fontSize: 'clamp(2.15rem, 4.7vw, 3.95rem)' }}
          >
            Essential Minerals.
            <br className="hidden sm:block" />{' '}
            <span className="text-[#8A5F0E]">Built for Global Trade.</span>
          </h1>

          <p className="text-[15px] sm:text-base text-[#475569] leading-relaxed max-w-2xl mx-auto mb-5 sm:mb-6">
            Supplying essential minerals and industrial commodities alongside requirement-based sourcing solutions from our office in Sohar.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/products"
              className="inline-flex items-center gap-2.5 pl-5 pr-2 py-2 text-sm font-semibold bg-[#0B1220] text-white hover:bg-[#162238] rounded-full transition-colors whitespace-nowrap group"
            >
              <span>Explore Our Products</span>
              <span className="w-7 h-7 rounded-full bg-[#E0AE48] text-[#0B1220] flex items-center justify-center transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
              </span>
            </Link>
            <button
              type="button"
              onClick={() => openRfq()}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-[#0B1220] bg-white border border-[#CBD5E1] hover:border-[#0B1220] rounded-full transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Request for Quote</span>
              <ArrowUpRight className="w-4 h-4 text-[#8A5F0E]" aria-hidden="true" />
            </button>
          </div>
        </motion.div>

        {/* Unobstructed 3-Panel Vivid Photographic Gallery Triptych */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 md:grid-cols-12 gap-4"
        >
          {GALLERY_PANELS.map((panel, idx) => (
            <Link
              key={panel.to}
              to={panel.to}
              className={`${panel.colClass} relative rounded-3xl overflow-hidden border border-[#E2E6EC] bg-[#EEF1F5] group block ${
                idx === 1 ? 'h-[250px] sm:h-[280px] lg:h-[300px]' : 'h-[220px] sm:h-[280px] lg:h-[300px]'
              }`}
            >
              <img
                src={panel.image}
                alt={panel.alt}
                loading="eager"
                decoding="sync"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
              />

              {/* Crisp Minimal Frosted White Label Tucked at Bottom */}
              <div className="absolute bottom-3 left-3 right-3 rounded-2xl bg-white/92 backdrop-blur-md border border-white/60 px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_8px_24px_rgba(11,18,32,0.12)]">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#8A5F0E] truncate">
                    {panel.eyebrow}
                  </p>
                  <p className="font-display text-sm font-bold text-[#0B1220] truncate">
                    {panel.title}
                  </p>
                </div>
                <ArrowUpRight
                  className="w-4 h-4 text-[#0B1220] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </div>
            </Link>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
