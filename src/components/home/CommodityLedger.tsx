import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Compass } from 'lucide-react';
import { products } from '../../data/products';
import { SmartImage, type VisualIconKey } from '../common/SmartImage';
import { useRfqModal } from '../../context/RfqModalContext';

const coreProducts = products.filter((p) => p.slug !== 'other-minerals');

const iconForSlug: Record<string, VisualIconKey> = {
  sulphur: 'flask',
  'chrome-ore': 'mountain',
  bitumen: 'droplets',
  urea: 'box',
  'manganese-ore': 'layers',
  'iron-ore': 'mountain',
  'other-minerals': 'compass',
};

export function CommodityLedger() {
  const [selectedSlug, setSelectedSlug] = useState<string>(coreProducts[0].slug);
  const reducedMotion = useReducedMotion();
  const { openRfq } = useRfqModal();
  const active = coreProducts.find((p) => p.slug === selectedSlug) || coreProducts[0];
  const activeIdx = coreProducts.findIndex((p) => p.slug === active.slug);

  return (
    <div className="space-y-4">
      {/* Kinetic Bento Commodity Mosaic */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Featured Specimen Spotlight Card */}
        <div className="lg:col-span-7 rounded-3xl bg-white border border-[#E2E6EC] p-5 sm:p-7 flex flex-col justify-between gap-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.slug}
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="flex flex-col justify-between h-full gap-6"
            >
              <div className="relative rounded-2xl overflow-hidden border border-[#E2E6EC]">
                <SmartImage
                  src={active.image}
                  alt={active.imageAlt}
                  tone={active.visualTone}
                  icon={iconForSlug[active.slug] || 'layers'}
                  label={active.motifLabel}
                  className="aspect-[16/9] w-full"
                />
                <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-[#0B1220]/82 backdrop-blur-md border border-white/15 px-4 py-2.5 flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] font-medium text-[#E0AE48] uppercase tracking-wider">
                    0{activeIdx + 1} · {active.categoryLabel}
                  </span>
                  <span className="text-xs text-white/90 truncate hidden sm:inline">
                    {active.shortApplications}
                  </span>
                </div>
              </div>

              <div className="space-y-4 px-1">
                <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1220] tracking-[-0.03em]">
                  {active.name}
                </h3>

                <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                  {active.overview}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="rounded-xl bg-[#F5F6F8] px-4 py-3">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#5A6578]">
                      Grades &amp; Specs
                    </p>
                    <p className="text-xs font-semibold text-[#0B1220] mt-0.5">
                      Available upon enquiry
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#F5F6F8] px-4 py-3">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#5A6578]">
                      Origin &amp; Availability
                    </p>
                    <p className="text-xs font-semibold text-[#0B1220] mt-0.5">
                      Subject to confirmation
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1 px-1">
                <Link
                  to={`/products/${active.slug}`}
                  className="inline-flex items-center gap-2 pl-5 pr-2 py-2 text-sm font-semibold bg-[#0B1220] text-white rounded-full hover:bg-[#162238] transition-colors group"
                >
                  <span>View Product</span>
                  <span className="w-7 h-7 rounded-full bg-[#E0AE48] text-[#0B1220] flex items-center justify-center transition-transform group-hover:translate-x-0.5">
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => openRfq({ type: 'minerals', product: active.slug })}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-[#0B1220] bg-[#F5F6F8] hover:bg-[#E2E6EC] rounded-full transition-colors cursor-pointer"
                >
                  <span>Request for Quote</span>
                  <ArrowUpRight className="w-4 h-4 text-[#8A5F0E]" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right: Interactive 2-Column Commodity Selector Mosaic */}
        <div
          role="tablist"
          aria-label="Commodities index"
          className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          {coreProducts.map((product, idx) => {
            const isSelected = product.slug === active.slug;
            const isLastOdd = idx === coreProducts.length - 1 && coreProducts.length % 2 === 1;
            return (
              <button
                key={product.slug}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onMouseEnter={() => setSelectedSlug(product.slug)}
                onClick={() => setSelectedSlug(product.slug)}
                className={`relative rounded-2xl p-5 text-left flex flex-col justify-start gap-3 border transition-all duration-200 cursor-pointer overflow-hidden ${
                  isLastOdd ? 'sm:col-span-2' : ''
                } ${
                  isSelected
                    ? 'bg-[#0B1220] text-white border-[#0B1220] shadow-[0_12px_28px_rgba(11,18,32,0.16)] obsidian-mesh'
                    : 'bg-white text-[#0B1220] border-[#E2E6EC] hover:border-[#8A5F0E]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`font-mono text-xs font-medium tabular-nums ${
                      isSelected ? 'text-[#E0AE48]' : 'text-[#8A5F0E]'
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <ArrowUpRight
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isSelected ? 'text-[#E0AE48] translate-x-0.5 -translate-y-0.5' : 'text-[#94A3B8]'
                    }`}
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <p
                    className={`font-display text-lg font-bold tracking-tight ${
                      isSelected ? 'text-white' : 'text-[#0B1220]'
                    }`}
                  >
                    {product.name}
                  </p>
                  <p
                    className={`text-xs mt-1 leading-snug line-clamp-2 ${
                      isSelected ? 'text-slate-300' : 'text-[#5A6578]'
                    }`}
                  >
                    {product.categoryLabel}
                  </p>
                </div>
                <p
                  className={`mt-auto pt-2.5 border-t text-[11px] leading-snug line-clamp-1 ${
                    isSelected
                      ? 'border-white/10 text-slate-400'
                      : 'border-[#E2E6EC] text-[#64748B]'
                  }`}
                >
                  {product.shortApplications}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sleek Obsidian Custom Requirement Strip */}
      <div className="rounded-3xl bg-[#0B1220] text-white px-6 sm:px-9 py-7 flex flex-col md:flex-row md:items-center justify-between gap-6 obsidian-mesh border border-white/10">
        <div className="flex items-start gap-4 max-w-2xl">
          <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
            <Compass className="w-5 h-5 text-[#E0AE48]" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
              Looking for another product or mineral?
            </h3>
            <p className="text-sm text-slate-300 mt-1 leading-relaxed">
              Submit your customer-specific mineral or industrial material requirement with target volume and destination for review.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => openRfq({ type: 'minerals', product: 'other-minerals' })}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold bg-[#E0AE48] text-[#0B1220] rounded-full hover:bg-[#EBC066] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Submit Custom Requirement</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
