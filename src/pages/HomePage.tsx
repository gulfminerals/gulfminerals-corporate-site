import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import { companyConfig } from '../config/company';
import {
  chinaSourcingCapabilities,
  routeSeoMap,
  whyGulfMinerals,
} from '../data/siteContent';
import { buildOrganizationJsonLd } from '../utils/seo';
import { Seo } from '../components/common/Seo';
import { SmartImage } from '../components/common/SmartImage';
import { HeroCarousel } from '../components/home/HeroCarousel';
import { CommodityLedger } from '../components/home/CommodityLedger';
import { HowWeWorkTimeline } from '../components/home/HowWeWorkTimeline';
import { PartOfGroupBand } from '../components/home/PartOfGroupBand';
import { useRfqModal } from '../context/RfqModalContext';

export default function HomePage() {
  const { openRfq } = useRfqModal();
  const seo = routeSeoMap['/'];
  const jsonLd = useMemo(() => [buildOrganizationJsonLd()], []);

  return (
    <>
      <Seo title={seo.title} description={seo.description} path="/" jsonLd={jsonLd} />

      {/* 1. Centered Daylight Triptych Hero */}
      <HeroCarousel />

      {/* 2. Company Introduction — Asymmetric Photo + Corridor Bento */}
      <section className="px-3 sm:px-6 pt-8 sm:pt-10 pb-8 lg:pb-12">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-6 rounded-3xl bg-white border border-[#E2E6EC] p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#8A5F0E]">
                About Gulf Minerals
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold text-[#0B1220] tracking-[-0.03em] leading-[1.08]">
                Focused Mineral Supply &amp; International Procurement
              </h2>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-xl">
                Gulf Minerals International Trading LLC, part of Terra Axis Group, operates from Sohar, Sultanate of Oman as a dedicated trading and procurement entity. We facilitate mineral supply, commodity exports and requirement-based international sourcing for industrial buyers worldwide.
              </p>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-xl">
                Across sulphur, chrome ore, bitumen, urea, manganese ore, iron ore and custom sourcing briefs, every enquiry is reviewed individually around specification preferences, packaging and commercial requirements.
              </p>
            </div>
            <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E6EC]">
              <Link
                to="/about-us"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B1220] hover:text-[#8A5F0E] transition-colors pt-4"
              >
                <span>Read Company Overview</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <span className="font-mono text-[11px] text-[#5A6578] pt-4 inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#8A5F0E]" aria-hidden="true" />
                <span>Sohar, Oman</span>
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-3xl overflow-hidden border border-[#E2E6EC] min-h-[280px] bg-white">
            <SmartImage
              src={companyConfig.assets.companySohar}
              alt="Coastal industrial port corridor in Sohar, Sultanate of Oman with Hajar mountains"
              className="w-full h-full"
              tone="navy"
              icon="ship"
            />
          </div>
        </div>
      </section>

      {/* 4. Interactive Kinetic Commodity Bento Mosaic */}
      <section className="px-3 sm:px-6 py-10 lg:py-14 scroll-mt-28">
        <div className="max-w-[1440px] mx-auto">
          <div className="mb-8 px-1">
            <div className="max-w-2xl space-y-2.5">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#8A5F0E]">
                Commodity Portfolio
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1220] tracking-[-0.03em]">
                Minerals &amp; Industrial Commodities
              </h2>
              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                Select any commodity tile to inspect overview notes and enquiry options. Grades, specifications, packaging, origins and availability remain subject to confirmation.
              </p>
            </div>
          </div>

          <CommodityLedger />
        </div>
      </section>

      {/* 5. How We Work — 2x3 Interactive Bento Grid */}
      <HowWeWorkTimeline />

      {/* 6. China Sourcing — Asymmetric Bento Matrix */}
      <section className="px-3 sm:px-6 py-10 lg:py-14">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-5 rounded-3xl bg-[#0B1220] text-white flex flex-col justify-between obsidian-mesh relative overflow-hidden">
            <div className="relative h-48 sm:h-52 w-full overflow-hidden border-b border-white/10">
              <SmartImage
                src={companyConfig.assets.globalSourcingWarehouse}
                alt="Organized international industrial procurement warehouse and export staging yard"
                tone="navy"
                icon="boxes"
                className="w-full h-full"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B1220] via-[#0B1220]/20 to-transparent"
              />
            </div>
            <div className="p-7 sm:p-9 pt-5 flex flex-col justify-between gap-7 flex-1">
              <div className="space-y-3.5">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#E0AE48]">
                  International Sourcing
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-[-0.03em] leading-[1.08]">
                  Product Sourcing
                </h2>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  Requirement-based import and procurement enquiries sourced from China across machinery, construction materials, electrical components and custom-manufactured lines.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/products#sourcing"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#E0AE48] text-[#0B1220] rounded-full hover:bg-[#EBC066] transition-colors"
                >
                  <span>Explore Sourcing</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={() => openRfq({ type: 'china-sourcing' })}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white border border-white/25 hover:bg-white/10 rounded-full transition-colors cursor-pointer"
                >
                  <span>Submit Requirement</span>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {chinaSourcingCapabilities.map((cap, idx) => (
              <div
                key={cap.title}
                className="rounded-3xl bg-white border border-[#E2E6EC] p-6 sm:p-7 flex flex-col justify-between gap-4 hover:border-[#8A5F0E] transition-colors"
              >
                <span className="font-mono text-xs font-medium text-[#8A5F0E] tabular-nums">
                  0{idx + 1}
                </span>
                <div className="space-y-2">
                  <h3 className="font-display text-xl font-bold text-[#0B1220] tracking-tight">
                    {cap.title}
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {cap.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Why Gulf Minerals — Clean Watermark Bento Grid */}
      <section className="px-3 sm:px-6 py-10 lg:py-14">
        <div className="max-w-[1440px] mx-auto">
          <div className="max-w-2xl mb-8 px-1 space-y-2.5">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#8A5F0E]">
              Commercial Strengths
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1220] tracking-[-0.03em]">
              Why Gulf Minerals
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {whyGulfMinerals.map((item, idx) => (
              <div
                key={item.id}
                className="relative rounded-3xl bg-white border border-[#E2E6EC] p-7 space-y-3 overflow-hidden"
              >
                <span
                  aria-hidden="true"
                  className="absolute -top-3 right-5 font-display text-6xl font-extrabold text-[#0B1220]/[0.04] select-none pointer-events-none leading-none"
                >
                  0{idx + 1}
                </span>
                <span className="font-mono text-xs font-medium text-[#8A5F0E] tabular-nums relative z-10">
                  0{idx + 1}
                </span>
                <h3 className="font-display text-xl font-bold text-[#0B1220] tracking-tight relative z-10">
                  {item.title}
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed relative z-10">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Part of Terra Axis Group */}
      <PartOfGroupBand />

      {/* 9. Closing Modern Call to Action */}
      <section className="px-3 sm:px-6 pt-4 pb-6">
        <div className="max-w-[1440px] mx-auto rounded-3xl bg-[#0B1220] text-white p-8 sm:p-12 lg:p-14 obsidian-mesh spatial-dots-dark flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          <div className="max-w-2xl space-y-4">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#E0AE48]">
              Next Steps
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-[-0.035em] leading-[1.05]">
              Let’s Discuss Your Next Requirement.
            </h2>
            <p className="text-base text-slate-300 leading-relaxed">
              Share your commodity specifications or sourcing brief directly with our Sohar office for commercial review.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openRfq()}
              className="inline-flex items-center gap-2.5 pl-6 pr-2.5 py-2.5 text-sm font-semibold bg-[#E0AE48] text-[#0B1220] rounded-full hover:bg-[#EBC066] transition-colors whitespace-nowrap group cursor-pointer"
            >
              <span>Request for Quote</span>
              <span className="w-8 h-8 rounded-full bg-[#0B1220] text-[#E0AE48] flex items-center justify-center transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
              </span>
            </button>
            <Link
              to="/contact-us"
              className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-semibold border border-white/25 text-white rounded-full hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              Contact Our Team
            </Link>
          </div>
        </div>
      </section>

    </>
  );
}
